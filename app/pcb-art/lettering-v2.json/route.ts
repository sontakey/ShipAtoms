import { silkFont } from "@/lib/pcb-art-studio/lettering.server";

export const dynamic = "force-static";

export function GET() {
  return Response.json(silkFont(), {
    headers: {
      "Cache-Control": "public, max-age=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
