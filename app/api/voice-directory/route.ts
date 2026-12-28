import { directory } from "@/lib/voiceDirectory";

export const dynamic = "force-static";

export function GET() {
  return Response.json(directory);
}
