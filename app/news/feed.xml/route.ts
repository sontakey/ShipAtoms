import { base } from "@/lib";
import { news } from "@/lib/news";
export const dynamic = "force-static";
const xml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export function GET() {
  const rows = news
    .slice(0, 4)
    .flatMap(({ date, items }) =>
      items.map(
        (i) =>
          `<item><title>${xml(i.title)}</title><link>${xml(i.url)}</link><guid isPermaLink="false">${date}-${xml(i.url)}</guid><description>${xml(i.summary)}</description></item>`,
      ),
    );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ShipAtoms hardware news</title><link>${base}/news</link><description>Hardware releases, builds and fabrication news</description>${rows.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
