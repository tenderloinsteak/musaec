import { publicStatus } from "@/data/publicEntities";

export function GET() {
  return Response.json(publicStatus());
}
