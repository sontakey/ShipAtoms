import editions from "@/data/daily/editions.json";
import { base } from "@/lib";
export const dynamic = "force-static";
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function GET() {
  const url = base + "/trends/daily";
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>ShipAtoms Daily five</title><link>${url}</link><description>Five AI hardware projects and experiments</description>${editions
      .slice(0, 30)
      .map(
        ({ date, items, cutoff }) =>
          `<item><title>Daily five · ${date} · ${escape(items[0].name)}</title><link>${url}/${date}</link><guid>${url}/${date}</guid><pubDate>${new Date(cutoff).toUTCString()}</pubDate><description>${escape(items.map((i) => i.name + " — " + i.what).join(" "))}</description></item>`,
      )
      .join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
