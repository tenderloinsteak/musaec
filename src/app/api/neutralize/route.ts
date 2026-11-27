import { neutralizeRequest } from "@/lib/neutralize";

export function POST(request: Request) {
  return neutralizeRequest(request, { apiKey: process.env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL });
}
