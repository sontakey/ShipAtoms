import { pages } from "@/lib";
import { sitesList } from "@/lib/catalog";
export const dynamic = "force-static";
export function GET() {
  return Response.json([
    ...pages
      .filter((p) => p.section !== "site-map")
      .map((p) => [p.name, p.href, p.section, p.summary]),
    ...sitesList.map((p) => [p.name, p.href, p.tag, p.summary]),
  ]);
}
