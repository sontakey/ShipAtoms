import { lessons } from "@/lib/chip-lessons";
import { base, index } from "./index";
import { guides, pairs, chips, steps, questions } from "./programmatic";
import { faqSchema } from "@/components/BuildReference";
export function programData(path: string) {
  const b = guides.find((b) => b.href === path),
    pair = pairs.find((p) => p.href === path),
    c = chips.find((c) => c.href === path);
  const faq = b ? questions(b) : pair ? questions(pair.a, pair.b) : lessons[path]?.faq ?? [];
  const page = index.get(path)!;
  const links = c
    ? c.rows.map((p) => "/projects/" + p.slug)
    : path === "/chips"
      ? chips.map((c) => c.href)
      : path === "/how-to-flash"
        ? guides.map((b) => b.href)
        : [];
  const objects: object[] = [
    {
      "@type": b ? "HowTo" : links.length ? "CollectionPage" : "WebPage",
      name: page.name,
      url: base + path,
      description: page.summary,
      ...(b
        ? {
            image: base + b.image,
            step: steps(b).map((text) => ({ "@type": "HowToStep", text })),
          }
        : {}),
    },
  ];
  if (links.length)
    objects.push({
      "@type": "ItemList",
      itemListElement: links.map((url, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: base + url,
      })),
    });
  if (faq.length) objects.push(faqSchema(faq));
  return { b, c, pair, faq, objects };
}
