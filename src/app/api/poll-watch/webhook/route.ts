import { webHookRequest } from "@/lib/pollWatch";

export function POST(request: Request) {
  return webHookRequest(request, process.env.WEBHOOK_CUSTOM_ALLOWLIST);
}
