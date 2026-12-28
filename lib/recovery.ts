function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

// One insertion, deletion, substitution or adjacent transposition.
function near(a: string, b: string) {
  if (a === b) return true;
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  if (a.length !== b.length)
    return (
      a.slice(i + Number(a.length > b.length)) ===
      b.slice(i + Number(b.length > a.length))
    );
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}

export function recovery(query: string, index: string[][]) {
  const tokens = words(query.slice(0, 100))
    .filter((w) => w.length > 1)
    .slice(0, 5);
  type Link = { label: string; href: string; score: number };
  const pages: Link[] = [],
    collections: Link[] = [];
  const seen = new Set<string>();
  for (const [title, href] of index) {
    if (!/^\/[a-z0-9]/i.test(href) || seen.has(href)) continue;
    seen.add(href);
    const collection = href.startsWith("/collections/");
    const label = title.replace(/ collection$/i, "");
    const terms = words(label);
    const score = tokens.reduce(
      (sum, w) =>
        sum + (terms.includes(w) ? 4 : terms.some((t) => near(w, t)) ? 3 : 0),
      0,
    );
    if (collection || score)
      (collection ? collections : pages).push({ label, href, score });
  }
  const rank = (a: Link, b: Link) =>
    b.score - a.score || a.label.length - b.label.length;
  const design = pages.some((p) => /kicad|pcb/i.test(p.label) && p.score);
  if (design) {
    const tools = collections.find(
      (p) => p.href === "/collections/ai-hardware-design",
    );
    if (tools) tools.score += 2;
  }
  const relevant = collections.filter((link) => link.score > 0);
  const labels = new Set<string>();
  return {
    pages: pages
      .sort(rank)
      .filter(({ label }) => {
        const key = label.toLowerCase();
        if (labels.has(key)) return false;
        labels.add(key);
        return true;
      })
      .slice(0, 3),
    collections: (relevant.length ? relevant : collections)
      .sort(rank)
      .slice(0, 2),
  };
}
