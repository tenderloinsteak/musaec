import { getNewsWatch } from "@/lib/newsWatchRoute";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return getNewsWatch(new URL(request.url).searchParams.get("refresh") === "1");
}
