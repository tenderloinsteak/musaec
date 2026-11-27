import { publicStatus } from "../src/data/publicEntities";
import { neutralizeRequest } from "../src/lib/neutralize";
import { getNewsWatch } from "../src/lib/newsWatchRoute";
import { getPollWatch, webHookRequest } from "../src/lib/pollWatch";

type Binding = { OPENAI_API_KEY?: string; OPENAI_MODEL?: string; WEBHOOK_CUSTOM_ALLOWLIST?: string };
type Asset = { type: string; body: string };
declare const BUILT_ASSETS: Record<string, Asset>;
const assets = BUILT_ASSETS;

const worker = {
  async fetch(request: Request, env: Binding = {}) {
    const url = new URL(request.url);
    const sameOrigin = request.headers.get("origin");
    if (request.method === "POST" && sameOrigin && sameOrigin !== url.origin) {
      return Response.json({ error: "같은 사이트에서 다시 시도해 주세요." }, { status: 403 });
    }
    if (url.pathname === "/api/public-status" && request.method === "GET") return Response.json(publicStatus());
    if (url.pathname === "/api/news-watch" && request.method === "GET") {
      return getNewsWatch(url.searchParams.get("refresh") === "1");
    }
    if (url.pathname === "/api/neutralize" && request.method === "POST") {
      return neutralizeRequest(request, { apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL });
    }
    if (url.pathname === "/api/poll-watch" && request.method === "GET") {
      return Response.json(await getPollWatch(url.searchParams.has("refresh")));
    }
    if (url.pathname === "/api/poll-watch/webhook" && request.method === "POST") return webHookRequest(request, env.WEBHOOK_CUSTOM_ALLOWLIST);

    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    const asset = Object.hasOwn(assets, path) ? assets[path] : null;
    if (!asset || !["GET", "HEAD"].includes(request.method)) return new Response("페이지를 찾을 수 없어요.", { status: 404 });
    const headers = {
      "content-type": asset.type,
      "cache-control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      "x-content-type-options": "nosniff",
    };
    const body = request.method === "HEAD" ? null : Uint8Array.from(atob(asset.body), value => value.charCodeAt(0));
    return new Response(body, { headers });
  },
};
export default worker;
