import { unzipSync } from "fflate";
import { load } from "cheerio/slim";
import nationalPartyPolls from "@/data/nationalPartyPolls.json";
import { registryUrl, type NationalPartyPoll, type PartyPollSummary } from "@/data/pollWatch";

const noticeListUrl = "https://www.nesdc.go.kr/portal/bbs/B0000025/list.do?menuNo=200500";
const cacheMs = 6 * 60 * 60 * 1000;
const normalized = (value: string) => value.replace(/\s+/g, " ").trim();
const cellText = (value: unknown) => normalized(String(value ?? ""));

type Archive = {
  polls: NationalPartyPoll[];
  updatedAt: string;
  summary: PartyPollSummary;
};

const bundledPolls = nationalPartyPolls.polls as NationalPartyPoll[];
const bundledDates = bundledPolls.filter(poll => poll.surveyDate);
const bundledArchive: Archive = {
  polls: bundledPolls,
  updatedAt: nationalPartyPolls.collectedAt,
  summary: {
    count: nationalPartyPolls.pollCount ?? bundledPolls.length,
    startDate: bundledDates[0]?.surveyDate ?? null,
    endDate: bundledDates.at(-1)?.surveyDate ?? null,
  },
};

let cachedArchive: Archive | null = null;
let checkedAt = 0;
let pendingArchive: Promise<Archive> | null = null;

async function readText(url: string) {
  const response = await fetch(url, {
    headers: { "user-agent": "MUSAEC public polling archive/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("NESDC archive unavailable");
  return response.text();
}

function surveyDate(raw: string): string | null {
  const match = raw.match(/(?<!\d)(\d{2}|\d{4})\.(\d{1,2})\.(\d{1,2})/);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText.length === 2 ? `20${yearText}` : yearText);
  return `${year.toString().padStart(4, "0")}-${monthText.padStart(2, "0")}-${dayText.padStart(2, "0")}`;
}

function columnIndex(address: string): number {
  const letters = address.match(/^[A-Z]+/)?.[0] ?? "A";
  return [...letters].reduce((index, letter) => index * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

function parseSharedStrings(xml: string | undefined): string[] {
  if (!xml) return [];
  const document = load(xml, { xmlMode: true });
  return document("si").toArray().map(item =>
    document(item).find("t").toArray().map(text => document(text).text()).join(""),
  );
}

function parseSheet(xml: string, sharedStrings: string[]): unknown[][] {
  const document = load(xml, { xmlMode: true });
  return document("row").toArray().map(row => {
    const cells: unknown[] = [];
    for (const cell of document(row).find("c").toArray()) {
      const selection = document(cell);
      const index = columnIndex(selection.attr("r") ?? "A");
      const kind = selection.attr("t");
      const raw = selection.find("v").first().text();
      let value: unknown = raw;
      if (kind === "s") value = sharedStrings[Number(raw)] ?? "";
      else if (kind === "inlineStr") value = selection.find("is t").toArray().map(text => document(text).text()).join("");
      else if (kind !== "str" && kind !== "e" && raw !== "") {
        const numeric = Number(raw);
        value = Number.isFinite(numeric) ? numeric : raw;
      }
      cells[index] = value;
    }
    return cells;
  });
}

function parseWorkbook(bytes: Uint8Array): NationalPartyPoll[] {
  const archive = unzipSync(bytes);
  const decoder = new TextDecoder();
  const sharedStrings = parseSharedStrings(archive["xl/sharedStrings.xml"] ? decoder.decode(archive["xl/sharedStrings.xml"]) : undefined);
  const sheetPaths = Object.keys(archive)
    .filter(path => /^xl\/worksheets\/sheet\d+\.xml$/.test(path))
    .sort((a, b) => Number(a.match(/sheet(\d+)/)?.[1] ?? 0) - Number(b.match(/sheet(\d+)/)?.[1] ?? 0));
  const records = new Map<string, NationalPartyPoll>();

  for (const path of sheetPaths) {
    const rows = parseSheet(decoder.decode(archive[path]), sharedStrings);
    const headers = rows[0] ?? [];
    const partyHeaders = rows[1] ?? [];
    const partyColumns = partyHeaders.flatMap((value, index) =>
      index >= 10 && value && cellText(value) ? [[cellText(value), index] as const] : [],
    );
    const columns = partyColumns.length ? partyColumns : headers.flatMap((value, index) =>
      index >= 10 && value && cellText(value) ? [[cellText(value), index] as const] : [],
    );

    for (const row of rows.slice(2)) {
      const idValue = row[0];
      if (typeof idValue !== "number" || !Number.isFinite(idValue)) continue;
      const id = String(Math.trunc(idValue));
      const support = Object.fromEntries(columns.flatMap(([party, index]) => {
        const value = row[index];
        return typeof value === "number" && Number.isFinite(value) ? [[party, value]] : [];
      }));
      if (!Object.keys(support).length) continue;
      const dateLabel = cellText(row[3]);
      records.set(id, {
        id,
        pollster: cellText(row[1]),
        sponsor: cellText(row[2]),
        surveyDate: surveyDate(dateLabel),
        surveyDateLabel: dateLabel,
        method: cellText(row[4]),
        sampleFrame: cellText(row[5]),
        sampleSize: typeof row[6] === "number" ? Math.trunc(row[6]) : null,
        contactRate: typeof row[7] === "number" ? row[7] : null,
        responseRate: typeof row[8] === "number" ? row[8] : null,
        margin: cellText(row[9]),
        partySupport: support,
        sourceUrl: registryUrl,
      });
    }
  }

  return [...records.values()].sort((a, b) =>
    (a.surveyDate ?? "").localeCompare(b.surveyDate ?? "") || Number(a.id) - Number(b.id),
  );
}

async function fetchOfficialArchive(): Promise<Archive> {
  const listing = load(await readText(noticeListUrl));
  const noticePath = listing('a[href*="/B0000025/view.do"][href*="nttId="]').first().attr("href");
  const noticeId = noticePath?.match(/nttId=(\d+)/)?.[1];
  if (!noticePath || !noticeId) throw new Error("Latest NESDC notice not found");

  const noticeUrl = new URL(`/portal/bbs/B0000025/view.do?nttId=${noticeId}&menuNo=200500`, "https://www.nesdc.go.kr").href;
  const detail = load(await readText(noticeUrl));
  const workbookAnchor = detail("a[href*='FileDown.do']").toArray().find(anchor =>
    normalized(detail(anchor).text()).toLowerCase().endsWith(".xlsx"),
  );
  const href = workbookAnchor ? detail(workbookAnchor).attr("href") : undefined;
  if (!href) throw new Error("Latest NESDC notice has no XLSX file");

  const workbookUrl = new URL(href, noticeUrl).href;
  const response = await fetch(workbookUrl, {
    headers: { "user-agent": "MUSAEC public polling archive/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("NESDC workbook unavailable");
  const workbook = new Uint8Array(await response.arrayBuffer());
  if (workbook[0] !== 0x50 || workbook[1] !== 0x4b) throw new Error("NESDC workbook is not an XLSX file");

  const polls = parseWorkbook(workbook);
  if (!polls.length) throw new Error("NESDC workbook has no poll rows");
  const dated = polls.filter(poll => poll.surveyDate);
  return {
    polls,
    updatedAt: new Date().toISOString(),
    summary: {
      count: polls.length,
      startDate: dated[0]?.surveyDate ?? null,
      endDate: dated.at(-1)?.surveyDate ?? null,
    },
  };
}

export function getNationalPollArchive(refresh = false): Promise<Archive> {
  if (!refresh && cachedArchive && Date.now() - checkedAt < cacheMs) return Promise.resolve(cachedArchive);
  if (!pendingArchive) {
    pendingArchive = fetchOfficialArchive().then(archive => {
      cachedArchive = archive;
      checkedAt = Date.now();
      return archive;
    }).catch(() => cachedArchive ?? bundledArchive).finally(() => { pendingArchive = null; });
  }
  return pendingArchive;
}
