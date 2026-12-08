import { load } from "cheerio/slim";

export const NEWS_REFRESH_INTERVAL_MS = 15 * 60 * 1000;

export const newsSources = [
  { id: "yonhap", name: "연합뉴스", feedUrl: "https://www.yna.co.kr/rss/news.xml", host: "www.yna.co.kr" },
  { id: "mbn", name: "MBN", feedUrl: "https://www.mbn.co.kr/rss/", host: "www.mbn.co.kr" },
];

const RETENTION_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_ARTICLES = 240;
const MAX_FEED_ITEMS = 60;
const MAX_FEED_BYTES = 4_000_000;
const USER_AGENT = "Mozilla/5.0 (compatible; MUSAECNewsCollector/1.0)";
const encoder = new TextEncoder();

async function stableHash(value, length) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("").slice(0, length);
}

function categoryFor(title) {
  if (/대통령|국회|정당|정치|선거|정부|장관|의원|법안|검찰|법원|정책|공천|여당|야당/.test(title)) return "정치";
  if (/경제|금리|물가|주가|증시|기업|산업|수출|부동산|고용|임금|예산|세금|은행/.test(title)) return "경제";
  if (/사회|사고|사건|경찰|교육|학교|수능|대학|교사|학생|부정행위|의료|병원|노동|주거|복지|환경|재난|안전/.test(title)) return "사회";
  if (/미국|중국|일본|북한|국제|외교|전쟁|유럽|세계|해외|트럼프|유엔|러시아/.test(title)) return "국제";
  return "기타";
}

function articleUrl(raw, source) {
  try {
    const url = new URL(raw);
    if (!(["https:", "http:"].includes(url.protocol)) || url.hostname !== source.host) return null;
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|ref$|source$|plink$|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return null;
  }
}

function feedPreview(raw, title) {
  const excerpt = load(raw, {}, false);
  excerpt("script, style, template").remove();
  const text = excerpt.root().text()
    .replace(/^\s*\([^()]{1,40}=연합뉴스\)\s*[^=]{1,60}=\s*/u, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length < 24 || text === title || /^\((?:단위|자료)/u.test(text)) return undefined;
  const firstSentence = text.match(/^.*?[.!?。](?=\s|[가-힣A-Z]|$)/u)?.[0] ?? text;
  const words = firstSentence.split(" ").slice(0, 11).join(" ");
  const preview = words.slice(0, 82).replace(/[. …]+$/u, "");
  return preview.length >= 24 ? `${preview}${preview.length < firstSentence.replace(/[. …]+$/u, "").length || /(?:\.\.|…)$/.test(firstSentence) ? "…" : "."}` : undefined;
}

async function parseFeed(xml, source) {
  const $ = load(xml, { xmlMode: true });
  const articles = $("item").toArray().slice(0, MAX_FEED_ITEMS).flatMap(item => {
    const node = $(item);
    const title = node.find("title").first().text().replace(/\s+/g, " ").trim();
    const rawLink = node.find("link").first().text().trim() || node.find("link").first().attr("href") || "";
    const url = articleUrl(rawLink, source);
    if (!title || !url) return [];
    const rawDate = node.find("pubDate").first().text().trim() || node.find("dc\\:date").first().text().trim();
    const parsedDate = Date.parse(rawDate);
    const publishedAt = Number.isFinite(parsedDate) ? new Date(parsedDate).toISOString() : null;
    const preview = feedPreview(node.find("description").first().text(), title);
    return [{ sourceId: source.id, sourceName: source.name, title, url, publishedAt, category: categoryFor(title), preview }];
  });
  return Promise.all(articles.map(async article => ({ ...article, id: await stableHash(article.url, 20) })));
}

async function fetchSource(source) {
  try {
    const response = await fetch(source.feedUrl, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/rss+xml, application/xml, text/xml, */*" },
      signal: AbortSignal.timeout(12_000),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Feed unavailable");
    const body = await response.text();
    if (encoder.encode(body).byteLength > MAX_FEED_BYTES || !/<(?:rss|rdf:RDF|feed)\b/i.test(body)) {
      throw new Error("Invalid feed");
    }
    const articles = await parseFeed(body, source);
    if (!articles.length) throw new Error("No readable items");
    return { status: { id: source.id, name: source.name, feedUrl: source.feedUrl, ok: true, itemCount: articles.length }, articles };
  } catch {
    return { status: { id: source.id, name: source.name, feedUrl: source.feedUrl, ok: false, itemCount: 0, error: "피드 확인이 필요해요." }, articles: [] };
  }
}

const titleStopwords = new Set(["오늘", "종합", "속보", "정치", "경제", "사회", "국제", "뉴스", "관련", "대책", "가운데", "대한", "전국", "정부", "대통령", "국회", "의원", "정당", "장관", "날씨", "기상"]);
const salientShortTokens = new Set(["수능", "탄핵", "코스닥", "코스피", "한미", "한중", "한일", "AI", "의대"]);
const tokenCache = new WeakMap();

function titleTokens(article) {
  const cached = tokenCache.get(article);
  if (cached) return cached;
  const tokens = new Set((article.title.replace(/\d{1,2}월\s*\d{1,2}일/g, " ").match(/[\p{Script=Hangul}\p{L}\d]+(?:[.%]\d+)?/gu) ?? [])
    .map(token => token.replace(/(으로부터|으로는|에서는|에게는|으로|에서|에게|에는|부터|까지|처럼|보다|와|과|은|는|이|가|을|를|의|로|에|도|만)$/u, ""))
    .filter(token => token.length >= 2 && !titleStopwords.has(token)));
  tokenCache.set(article, tokens);
  return tokens;
}

function commonTitleTerms(first, second) {
  const left = titleTokens(first);
  const right = titleTokens(second);
  const common = [];
  for (const leftToken of left) {
    const match = [...right].find(rightToken => leftToken === rightToken ||
      ((Math.min(leftToken.length, rightToken.length) >= 3 || salientShortTokens.has(leftToken) || salientShortTokens.has(rightToken)) &&
        (leftToken.includes(rightToken) || rightToken.includes(leftToken))));
    if (match && !common.includes(match)) common.push(match);
  }
  return common;
}

function titleSimilarity(first, second) {
  const left = titleTokens(first);
  const right = titleTokens(second);
  if (!left.size || !right.size) return 0;
  const common = commonTitleTerms(first, second);
  const coverage = common.length / Math.min(left.size, right.size);
  const hasSpecificTerm = common.some(token => token.length >= 3 || /\d/.test(token));
  if (common.length >= 3 && coverage >= 0.28) return coverage;
  if (common.length >= 2 && coverage >= 0.3 && hasSpecificTerm) return coverage;
  return 0;
}

async function buildStories(articles) {
  const clusters = [];
  const sorted = [...articles].sort((left, right) => (Date.parse(right.publishedAt ?? "") || 0) - (Date.parse(left.publishedAt ?? "") || 0));
  for (const article of sorted) {
    const matches = clusters.map(cluster => ({
      cluster,
      score: Math.max(0, ...cluster.articles
        .filter(existing => existing.sourceId !== article.sourceId)
        .map(existing => titleSimilarity(existing, article))),
    })).filter(match => match.score >= 0.36).sort((left, right) => right.score - left.score);
    if (matches.length) matches[0].cluster.articles.push(article);
    else clusters.push({ articles: [article] });
  }

  const stories = clusters.flatMap(cluster => {
    const grouped = [...cluster.articles].sort((left, right) => (Date.parse(right.publishedAt ?? "") || 0) - (Date.parse(left.publishedAt ?? "") || 0));
    const sourceCount = new Set(grouped.map(article => article.sourceId)).size;
    if (sourceCount < 2) return [];
    const title = grouped[0].title;
    const digest = grouped.map(article => article.id).sort().join(":");
    const nextSource = grouped.find(article => article.sourceId !== grouped[0].sourceId);
    return [{
      digest,
      title,
      category: grouped[0].category,
      latestAt: grouped.find(article => article.publishedAt)?.publishedAt ?? null,
      sourceCount,
      articleCount: grouped.length,
      comparisonTerms: nextSource ? commonTitleTerms(grouped[0], nextSource).slice(0, 5) : [],
      articles: grouped,
    }];
  });
  const withIds = await Promise.all(stories.map(async ({ digest, ...story }) => ({
    ...story, id: await stableHash(digest, 14),
  })));
  return withIds.sort((left, right) => (Date.parse(right.latestAt ?? "") || 0) - (Date.parse(left.latestAt ?? "") || 0));
}

/** @param {{ previous?: import("../types/news").NewsWatchData, now?: string }} [options] */
export async function collectNews({ previous, now = new Date().toISOString() } = {}) {
  const sourceResults = await Promise.all(newsSources.map(fetchSource));
  const cutoff = Date.parse(now) - RETENTION_MS;
  const merged = new Map();
  for (const article of [...(previous?.articles ?? []), ...sourceResults.flatMap(result => result.articles)]) {
    if (article.publishedAt && Date.parse(article.publishedAt) < cutoff) continue;
    merged.set(article.id, article);
  }
  const articles = [...merged.values()]
    .sort((left, right) => (Date.parse(right.publishedAt ?? "") || 0) - (Date.parse(left.publishedAt ?? "") || 0))
    .slice(0, MAX_ARTICLES);
  const oldIds = new Set((previous?.articles ?? []).map(article => article.id));
  const hasNewArticles = articles.some(article => !oldIds.has(article.id));
  return {
    checkedAt: now,
    generatedAt: hasNewArticles ? now : previous?.generatedAt ?? null,
    sources: sourceResults.map(result => result.status),
    articles,
    stories: await buildStories(articles),
  };
}
