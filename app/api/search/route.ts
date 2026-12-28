import { pcbTools } from "@/lib/pcb";
import { pages } from "@/lib";
import { all, sitesList } from "@/lib/catalog";
export const dynamic = "force-static";
export function GET() {
  const pcb = new Map(
    pcbTools.map((t) => [
      t.href,
      [t.name, t.category, ...t.formats, ...t.delivery],
    ]),
  );
  const families = new Map(
    all.filter((x) => x.platforms).map((x) => [x.href, x.platforms!]),
  );
  const labels = new Map(all.map((card) => [card.href, card.repoLabel]));
  return Response.json([
    ...pages
      .filter((p) => p.section !== "site-map")
      .map((p) => [
        [p.name, labels.get(p.href)].filter(Boolean).join(" · "),
        p.href,
        p.section,
        p.summary,
        ...(pcb.get(p.href) || []),
        ...(families.get(p.href) || []),
      ]),
    ...sitesList.map((p) => [p.name, p.href, p.tag, p.summary]),
  ]);
}
