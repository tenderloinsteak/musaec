import archivedNews from "../data/neutralNews.json";
import type { NewsWatchData } from "../types/news";
import { collectNews, NEWS_REFRESH_INTERVAL_MS } from "./newsWatch.mjs";

let lastResult: { at: number; data: NewsWatchData } | null = null;
let pending: Promise<NewsWatchData> | null = null;

export async function getNewsWatch(force: boolean) {
  const headers = { "Cache-Control": "no-store" };
  if (!force && lastResult && Date.now() - lastResult.at < NEWS_REFRESH_INTERVAL_MS) {
    return Response.json(lastResult.data, { headers });
  }

  const previous = lastResult?.data ?? (archivedNews as NewsWatchData);
  pending ??= collectNews({ previous })
    .then(data => {
      lastResult = { at: Date.now(), data };
      return data;
    })
    .catch(() => previous)
    .finally(() => { pending = null; });
  return Response.json(await pending, { headers });
}
