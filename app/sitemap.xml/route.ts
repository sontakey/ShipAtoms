import { mapSections, xml } from "@/lib/exports";
export const dynamic = "force-static";
export function GET() {
  return xml(
    "sitemapindex",
    "sitemap",
    mapSections.map((k) => "/sitemap/" + k + ".xml"),
  );
}
