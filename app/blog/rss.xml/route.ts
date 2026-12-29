import { base } from "@/lib";
import { posts } from "@/lib/blog";
export const dynamic = "force-static";
function escape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
export function GET() {
  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>ShipAtoms field notes</title><link>' +
      base +
      '/blog</link><atom:link href="' +
      base +
      '/blog/rss.xml" rel="self" type="application/rss+xml"/><description>Practical notes on designing and making hardware.</description><language>en</language>',
    ...posts.map(
      (p) =>
        "<item><title>" +
        escape(p.title) +
        "</title><link>" +
        base +
        p.href +
        "</link><guid>" +
        base +
        p.href +
        "</guid><category>" +
        p.topic +
        "</category><pubDate>" +
        new Date(p.published).toUTCString() +
        "</pubDate><description>" +
        escape(p.intro) +
        "</description></item>",
    ),
    "</channel></rss>",
  ];
  return new Response(feed.join("\n"), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
