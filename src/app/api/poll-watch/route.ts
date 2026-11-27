import { getPollWatch } from "@/lib/pollWatch";

export async function GET(request: Request) {
  return Response.json(await getPollWatch(new URL(request.url).searchParams.has("refresh")));
}
