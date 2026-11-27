import archivedNews from "../data/neutralNews.json";
import type { NewsWatchData } from "../types/news";
import { collectNews, NEWS_REFRESH_INTERVAL_MS } from "./newsWatch.mjs";

let lastResult: { at: number; data: NewsWatchData } | null = null;

export async function getNewsWatch(force: boolean) {
  const headers = { "Cache-Control": "no-store" };
  if (!force && lastResult && Date.now() - lastResult.at < NEWS_REFRESH_INTERVAL_MS) {
    return Response.json(lastResult.data, { headers });
  }

  try {
    const data = await collectNews({ previous: archivedNews as NewsWatchData });
    lastResult = { at: Date.now(), data };
    return Response.json(data, { headers });
  } catch {
    return Response.json(archivedNews, { headers });
  }
}
