import { additions } from "@/lib/new";
import { base } from "@/lib";
export const dynamic = "force-static";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export function GET() {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ShipAtoms Newly Added</title><link>${base}/new</link><atom:link href="${base}/new/feed.xml" rel="self" type="application/rss+xml"/><description>Latest hardware, software, firmware and projects</description>${additions
      .map((x) => {
        const url = escape(base + x.href);
        return `<item><title>${escape(x.name)}</title><link>${url}</link><guid>${url}</guid><category>${x.kind}</category><description>${escape([x.basis + " " + x.date, ...x.specs].join(" · "))}</description>${x.date ? "<pubDate>" + new Date(x.date).toUTCString() + "</pubDate>" : ""}</item>`;
      })
      .join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
