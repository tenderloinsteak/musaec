import { existsSync } from "node:fs";
import { readFile, rename, writeFile } from "node:fs/promises";

for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of (await readFile(file, "utf8")).split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && match[2]) process.env[match[1]] ??= match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const path = new URL("../src/data/syncedPublicData.json", import.meta.url);
const previous = JSON.parse(await readFile(path, "utf8"));
const now = new Date().toISOString();
const assemblyKey = process.env.ASSEMBLY_API_KEY;
const necKey = process.env.NEC_API_KEY || process.env.DATA_GO_KR_API_KEY;
const partyNames = ["더불어민주당", "국민의힘", "조국혁신당", "개혁신당", "진보당"];
const periods = ["20260603", "20250603", "20240410"];
const curatedBillNos = ["2203518", "2203525", "2215443", "2215406"]; // Reviewed policy mappings live in publicEntities.ts.

async function request(url, label, params) {
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json, application/xml", "User-Agent": "MUSAEC/1.0" },
      signal: AbortSignal.timeout(5000),
      redirect: "error",
    });
    if (!res.ok) {
      console.warn(`[${label}] HTTP ${res.status}`);
      return "";
    }
    return await res.text();
  } catch (error) {
    console.warn(`[${label}] ${error.cause?.code || error.name}${params ? " · " + params : ""}`);
    return "";
  }
}

async function assembly(code, filters = {}, pSize = 300, pIndex = 1) {
  const query = new URLSearchParams({ ...(assemblyKey ? { KEY: assemblyKey } : {}), Type: "json", pSize, pIndex, ...filters });
  const raw = await request(`https://open.assembly.go.kr/portal/openapi/${code}?${query}`, code);
  if (!raw) return [];
  try {
    const json = JSON.parse(raw);
    const rows = json?.[code]?.[1]?.row;
    const result = json.RESULT?.CODE;
    if (result && result !== "INFO-200") console.warn(`[${code}] API ${String(result).replace(/[^A-Z0-9-]/g, "")}`);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

const pick = (row, ...keys) => keys.map((key) => String(row[key] ?? "").trim()).find(Boolean) ?? "";
function normalizeMember(row) {
  const rawPhoto = pick(row, "NAAS_PIC");
  return {
    name: pick(row, "HG_NM", "NAAS_NM"),
    party: pick(row, "POLY_NM", "PLPT_NM") || "무소속",
    constituency: pick(row, "ORIG_NM", "ELECD_NM") || "비례대표",
    committee: pick(row, "CMIT_NM", "CMITS"),
    memberCode: pick(row, "MONA_CD", "MEMBER_ID", "NAAS_CD"),
    photoUrl: /^https?:\/\//i.test(rawPhoto) ? rawPhoto.replace(/^http:/i, "https:") : null,
    recentVotes: [],
    agreeRate: null,
  };
}

const distinct = (items, key) => [...new Map(items.map(item => [key(item), item])).values()];
const memberRows = async () => {
  let fallback = [];
  const photos = new Map();
  for (const [service, filter] of [["ALLNAMEMBER", { GTELT_ERACO: "제22대" }], ["nwvrqwxyaytdsfvhu", {}]]) {
    const firstPage = await assembly(service, filter);
    if (firstPage.length < 100) continue;
    const allRows = firstPage.length === 300 ? [...firstPage, ...await assembly(service, filter, 300, 2)] : firstPage;
    const members = distinct(allRows.map(normalizeMember).filter(m => m.name && m.memberCode), m => m.memberCode);
    if (service === "ALLNAMEMBER") {
      for (const member of members) if (member.photoUrl) photos.set(member.memberCode, member.photoUrl);
      if (members.length >= 100) fallback = members;
    } else if (members.length >= 100) {
      return members.map(member => ({ ...member, photoUrl: member.photoUrl ?? photos.get(member.memberCode) ?? null }));
    }
  }
  return fallback;
};

function normalizeBill(row) {
  const billId = pick(row, "BILL_ID");
  return {
    billId, billNo: pick(row, "BILL_NO"), billName: pick(row, "BILL_NAME", "BILL_NM"),
    against: Number(pick(row, "NO_TCNT", "NAY_TCNT", "OPPST_NMPR_CNT")) || 0,
    date: pick(row, "PROC_DT", "VOTE_DATE"),
    url: `https://likms.assembly.go.kr/bill/billDetail.do?billId=${encodeURIComponent(billId)}`,
  };
}

async function loadBills() {
  const service = "ncocpgfiaoituanbr";
  const recent = (await assembly(service, { AGE: "22" }, 50)).map(normalizeBill);
  const curated = (await Promise.all(curatedBillNos.map(BILL_NO =>
    assembly(service, { AGE: "22", BILL_NO }, 10).then(rows => rows.filter(r => r.BILL_NO === BILL_NO)),
  ))).flat().map(normalizeBill);
  const contested = recent.filter(bill => bill.against > 5).sort((a, b) => b.date.localeCompare(a.date));
  return distinct([...curated, ...contested].filter(bill => bill.billId && bill.billName), b => b.billId).slice(0, 6);
}

async function loadAssembly() {
  if (!assemblyKey && !process.argv.includes("--allow-unkeyed")) return null;
  const [members, bills] = await Promise.all([memberRows(), loadBills()]);
  if (!members.length) return null;
  const index = new Map(members.map(m => [m.memberCode, m]));
  const nameIndex = new Map();
  for (const member of members) {
    nameIndex.set(member.name, nameIndex.has(member.name) ? null : member);
  }
  const results = await Promise.all(bills.map(async bill => {
    const service = "nojepdqqaweusdfbi";
    const filters = { AGE: "22", BILL_ID: bill.billId };
    const first = await assembly(service, filters);
    const rows = first.length === 300 ? [...first, ...await assembly(service, filters, 300, 2)] : first;
    for (const row of rows) {
      const rowCode = pick(row, "MONA_CD", "NAAS_CD");
      const member = (rowCode && index.get(rowCode)) || nameIndex.get(pick(row, "HG_NM", "NAAS_NM"));
      const vote = pick(row, "RESULT_VOTE_MOD");
      if (!member || !vote || member.recentVotes.some(v => v.billId === bill.billId)) continue;
      const { billId, billNo, billName, date, url } = bill;
      member.recentVotes.push({ billId, billNo, billName, date, url, vote });
    }
    return rows.length > 0;
  }));
  for (const member of members) {
    if (!member.recentVotes.length) {
      member.recentVotes = previous.legislators.find(old => old.memberCode === member.memberCode)?.recentVotes ?? [];
    } else {
      const old = previous.legislators.find(old => old.memberCode === member.memberCode);
      member.recentVotes = distinct([...(old?.recentVotes ?? []), ...member.recentVotes], vote => vote.billId);
    }
    member.recentVotes.sort((a, b) => b.date.localeCompare(a.date) || a.billId.localeCompare(b.billId));
    const active = member.recentVotes.filter(v => v.vote === "찬성" || v.vote === "반대");
    if (active.length) member.agreeRate = Math.round(100 * active.filter(v => v.vote === "찬성").length / active.length);
  }
  return { members, bills: results.some(Boolean) ? bills.filter((_, i) => results[i]) : previous.sampleContestedBills };
}

function xmlItems(raw) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return [...raw.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(match => Object.fromEntries(
    [...match[1].matchAll(/<(prms(?:Title|Cont)\d*)>([\s\S]*?)<\/\1>/gi)]
      .map(([, key, value]) => [key, value.replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1").replace(/&(amp|lt|gt|quot|apos);/g, (_, entity) => entities[entity])]),
  ));
}

async function fetchPledges(party, election) {
  const key = necKey.includes("%") ? necKey : encodeURIComponent(necKey);
  const query = new URLSearchParams({ sgId: election, partyName: party, resultType: "json", numOfRows: "10", pageNo: "1" });
  const url = `https://apis.data.go.kr/9760000/PartyPlcInfoInqireService/getPartyPlcInfoInqire?serviceKey=${key}&${query}`;
  const raw = (await request(url, "정당정책정보", election)).trim();
  if (!raw) return [];
  try {
    const response = raw.startsWith("<") ? null : JSON.parse(raw)?.response;
    const items = response?.body?.items;
    const records = raw.startsWith("<") ? xmlItems(raw) : (items?.item ?? items ?? []);
    if (response?.header?.resultCode && !["00", "INFO-00", "0"].includes(String(response.header.resultCode))) {
      console.warn(`[정당정책정보] API ${String(response.header.resultCode).replace(/[^A-Z0-9-]/g, "")}`);
    }
    return (Array.isArray(records) ? records : [records]).flatMap(record =>
      ["", ...Array.from({ length: 10 }, (_, i) => i + 1)].flatMap(n => {
        const title = pick(record, `prmsTitle${n}`);
        const content = pick(record, `prmsCont${n}`);
        return title ? [{ party, title, content, election, url: "https://policy.nec.go.kr/" }] : [];
      }),
    );
  } catch {
    return [];
  }
}

async function loadNec() {
  if (!necKey) return [];
  return (await Promise.all(periods.map(election => Promise.all(partyNames.map(party => fetchPledges(party, election)))))).flat(2);
}

const [assemblyResult, newPledges] = await Promise.all([loadAssembly(), loadNec()]);
const partyPledges = distinct([...previous.partyPledges, ...newPledges], p => [p.party, p.election, p.title].join("|"));
const assemblySyncedAt = assemblyResult ? now : previous.assemblySyncedAt;
const necSyncedAt = newPledges.length ? now : previous.necSyncedAt;
const legislators = assemblyResult?.members ?? previous.legislators;
const snapshot = {
  syncedAt: assemblyResult || newPledges.length ? now : previous.syncedAt,
  assemblySyncedAt, necSyncedAt,
  sourceMode: assemblySyncedAt && necSyncedAt ? "LIVE_PUBLIC_API" : assemblySyncedAt || necSyncedAt ? "PARTIAL_API" : "VERIFIED_SEED",
  assemblyMemberCount: legislators.length,
  necPledgeCount: partyPledges.length,
  legislators, partyPledges,
  sampleContestedBills: assemblyResult?.bills ?? previous.sampleContestedBills,
};
const temporary = new URL(`./syncedPublicData.${process.pid}.tmp`, path);
await writeFile(temporary, JSON.stringify(snapshot, null, 2) + "\n");
await rename(temporary, path);
console.log(`열린국회정보 이번 조회 ${assemblyResult?.members.length ?? 0}명, 선관위 이번 조회 ${newPledges.length}건`);
console.log(`스냅샷 ${snapshot.sourceMode} · 의원 ${snapshot.assemblyMemberCount}명 · 표결 보유 ${legislators.filter(m => m.recentVotes.length).length}명 · 공약 ${snapshot.necPledgeCount}건`);
