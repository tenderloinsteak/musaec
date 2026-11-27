import { load } from "cheerio/slim";
import { z } from "zod";
import { getNationalPollArchive } from "@/lib/nationalPollArchive";
import { registryUrl, snapshotPolls, trendSeries, webhookSpec, type NationalPartyPoll, type PollEntry, type PollWatch } from "@/data/pollWatch";

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
const lists = { result: null as PollWatch | null, pending: null as Promise<PollWatch> | null };

async function read(url: string) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(3500) });
  if (!response.ok) throw new Error("Registry request unavailable");
  return load(await response.text());
}

export function parseList(html: ReturnType<typeof load>): PollEntry[] {
  return html('a.row.tr[href*="/B0000005/view.do"]').slice(0, 6).toArray().flatMap(el => {
    const cells = html(el).find(":scope > .col").toArray().map(cell => normalize(html(cell).text()));
    const href = html(el).attr("href") ?? "";
    const id = href.match(/^\/portal\/bbs\/B0000005\/view\.do\?nttId=(\d+)/)?.[1];
    const [registration, pollster, sponsor, method, , title, registeredAt] = cells;
    if (!id || !/^\d+$/.test(registration) || !pollster || !title || !/^\d{4}-\d{2}-\d{2}$/.test(registeredAt)) return [];
    return [{
      id: registration, title, pollster, sponsor, method, registeredAt,
      detailUrl: `https://www.nesdc.go.kr/portal/bbs/B0000005/view.do?nttId=${id}&menuNo=200467`,
      period: null, sample: null, margin: null, responseRate: null,
    }];
  });
}

export function parseDetails(html: ReturnType<typeof load>) {
  const value = (pattern: RegExp) => {
    const header = html("th").filter((_, child) => pattern.test(normalize(html(child).text()))).first();
    return normalize(header.siblings("td").first().text()) || null;
  };
  const dates = [...new Set(value(/^조사일시$/)?.match(/\d{4}-\d{2}-\d{2}/g) ?? [])];
  return {
    period: dates.length ? [dates[0], dates.at(-1)].filter((date, i, arr) => i === 0 || arr[0] !== date).join(" ~ ") : null,
    sample: value(/^전체$/), margin: value(/^표본오차$/), responseRate: value(/^응답률 \(I\/\(I\+R\)\)/),
  };
}

async function checkRegistry(refreshArchive = false): Promise<PollWatch> {
  const checkedAt = new Date().toISOString();
  const archivePromise = getNationalPollArchive(refreshArchive);
  try {
    const registry = parseList(await read(registryUrl));
    if (!registry.length) throw new Error("No registered polls");
    const entries = await Promise.all(registry.map(async poll => {
      try {
        return { ...poll, ...parseDetails(await read(poll.detailUrl)) };
      } catch {
        return snapshotPolls.find(item => item.id === poll.id) ?? poll;
      }
    }));
    const archive = await archivePromise;
    return { checkedAt, liveConnected: true, latestPolls: entries, trendSeries,
      partyPolls: archive.polls.slice(-160), partyPollsUpdatedAt: archive.updatedAt, partyPollSummary: archive.summary, webhookSpec };
  } catch {
    const archive = await archivePromise;
    return { checkedAt, liveConnected: false, latestPolls: lists.result?.latestPolls ?? snapshotPolls, trendSeries,
      partyPolls: archive.polls.slice(-160), partyPollsUpdatedAt: archive.updatedAt, partyPollSummary: archive.summary, webhookSpec };
  }
}

export function getPollWatch(refresh = false) {
  const last = lists.result;
  const freshness = refresh || !last?.liveConnected ? 20_000 : 300_000;
  if (!refresh && last && Date.now() - Date.parse(last.checkedAt) < freshness) return Promise.resolve(last);
  lists.pending ??= checkRegistry(refresh).then(result => {
    lists.result = result;
    return result;
  }).finally(() => { lists.pending = null; });
  return lists.pending;
}

const webhookSchema = z.object({
  channelType: z.enum(webhookSpec.channels),
  methodFilter: z.enum(["ALL", "INTERVIEW_ONLY"]),
  webhookUrl: z.string().trim().max(500).optional(),
  dryRun: z.boolean().optional(),
});
const allowedDestination = (raw: string, channel: z.infer<typeof webhookSchema>["channelType"], custom: string) => {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.port || url.username || url.password || url.search || url.hash) return null;
    if (channel === "discord" && url.hostname === "discord.com" && /^\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+$/.test(url.pathname)) return url;
    if (channel === "slack" && url.hostname === "hooks.slack.com" && /^\/services\/(?:[A-Za-z0-9]+\/){2}[A-Za-z0-9]+$/.test(url.pathname)) return url;
    if (channel === "custom" && custom.split(",").map(value => value.trim()).includes(url.href)) return url;
  } catch {
    return null;
  }
  return null;
};

export async function webHookRequest(request: Request, customAllowlist = "") {
  if (Number(request.headers.get("content-length")) > 4000) return Response.json({ error: "입력 길이가 너무 깁니다." }, { status: 413 });
  const body = await request.text().catch(() => "");
  if (body.length > 4000) return Response.json({ error: "입력 길이가 너무 깁니다." }, { status: 413 });
  const json = await Promise.resolve().then(() => JSON.parse(body)).catch(() => null);
  const parsed = webhookSchema.safeParse(json);
  if (!parsed.success) return Response.json({ error: "채널과 조사방식을 다시 확인해 주세요." }, { status: 400 });
  const { channelType, methodFilter, dryRun, webhookUrl } = parsed.data;
  const destination = dryRun || !webhookUrl ? null : allowedDestination(webhookUrl, channelType, customAllowlist);
  if (!dryRun && webhookUrl && !destination) return Response.json({ error: "선택한 채널의 공식 HTTPS 주소 또는 등록된 사용자 지정 주소를 입력해 주세요." }, { status: 400 });
  const data = await getPollWatch();
  const poll = data.latestPolls.find(item => methodFilter === "ALL" || item.method.includes("면접"));
  if (!poll) return Response.json({ error: "조건에 맞는 등록 조사가 없어요." }, { status: 404 });
  const label = `무색 · 조사 등록 ${poll.id}`;
  const summary = `${poll.pollster} · ${poll.method} · ${poll.registeredAt}`;
  const payload = channelType === "discord" ?
    { allowed_mentions: { parse: [] }, embeds: [{ title: label, description: `${poll.title}\n${summary}`, url: poll.detailUrl }] } :
    channelType === "slack" ? { text: label, blocks: [
      { type: "section", text: { type: "plain_text", text: `${label}\n${poll.title}\n${summary}` } },
      { type: "actions", elements: [{ type: "button", text: { type: "plain_text", text: "등록 원문" }, url: poll.detailUrl }] },
    ] } : { event: webhookSpec.event, poll };
  if (!destination) return Response.json({ dispatched: false, dryRun: true, preview: { label, title: poll.title, summary, url: poll.detailUrl }, payload });
  try {
    const response = await fetch(destination, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4000), redirect: "error",
    });
    if (!response.ok) return Response.json({ dispatched: false, error: `수신 서버가 HTTP ${response.status}를 반환했어요.` }, { status: 502 });
    return Response.json({ dispatched: true, statusCode: response.status, payload });
  } catch {
    return Response.json({ dispatched: false, error: "수신 서버에 연결할 수 없어요." }, { status: 502 });
  }
}
