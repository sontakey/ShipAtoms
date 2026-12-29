const groups = [
  ["Collections", "collections"],
  ["Boards and devices", "products", "platforms"],
  ["Projects", "projects", "software", "build-logs"],
  [
    "Guides",
    "flashing-guides",
    "board-comparisons",
    "compare",
    "chips",
    "lessons",
    "flash",
    "guides",
  ],
  ["Tools", "tools", "hacker-tools"],
  ["Other pages"],
];
const types: Record<string, string> = {
  products: "Device",
  platforms: "Platform",
  collections: "Collection",
  projects: "Project",
  software: "Software",
  "build-logs": "Build log",
  "flashing-guides": "Flash guide",
  "board-comparisons": "Comparison",
  compare: "Comparison",
  chips: "Chip guide",
  lessons: "Lesson",
  tools: "Tool",
  "hacker-tools": "Tool",
  authors: "Author",
  blog: "Article",
  guides: "Guide",
  flash: "Flash guide",
  glossary: "Glossary",
  research: "Research",
};
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export function buildIndex(rows: string[][]) {
  return rows.map(([name, url, section, summary, ...tags]) => {
    const [title, label] = name.split(" · ");
    const group = groups.find((g) => g.includes(section)) ?? groups[5];
    const owner = /^\/(projects|software|discoveries)\//.test(url)
      ? (summary.match(/^([^/ ]+)\//)?.[1] ?? url.split("/")[2]?.split("--")[0])
      : undefined;
    const detail = [
      types[section] ?? "Page",
      owner && "@" + owner,
      label && !owner ? label : null,
      ...(section === "projects" || section === "software"
        ? tags.slice(0, 2)
        : []),
    ]
      .filter(Boolean)
      .join(" · ");
    const key = normalize(title);
    return {
      title,
      url,
      detail,
      group,
      key,
      words: key.split(" "),
      body: normalize([name, url, section, summary, ...tags].join(" ")),
    };
  });
}
type Entry = ReturnType<typeof buildIndex>[number];
// One insertion, deletion, substitution or adjacent transposition in a title prefix.
function near(word: string, q: string) {
  if (q.length < 4 || word.length < q.length - 1) return false;
  let i = 0;
  while (i < q.length && word[i] === q[i]) i++;
  if (i === q.length) return false;
  const rest = q.slice(i + 1);
  return (
    word.startsWith(rest, i) ||
    word.startsWith(rest, i + 1) ||
    word.startsWith(q.slice(i), i + 1) ||
    (word[i] === q[i + 1] &&
      word[i + 1] === q[i] &&
      word.startsWith(q.slice(i + 2), i + 2))
  );
}
export function search(entries: Entry[], query: string) {
  const term = normalize(query);
  if (!term) return [];
  const tokens = [...new Set(term.split(" "))];
  const buckets = groups.map(([name]) => ({
    name,
    hits: [] as { entry: Entry; score: number }[],
  }));
  outer: for (const entry of entries) {
    let score = entry.key === term ? 150 : entry.key.startsWith(term) ? 100 : 0;
    // A canonical hardware prefix outranks even an exact project name.
    if (score && (entry.group === groups[0] || entry.group === groups[1]))
      score += 60;
    for (const token of tokens) {
      if (entry.words.some((w) => w.startsWith(token))) score += 60;
      else if (entry.key.includes(token)) score += 40;
      else if (entry.words.some((w) => near(w, token))) score += 25;
      else if (!entry.body.includes(token)) continue outer;
    }
    const hits = buckets[groups.indexOf(entry.group)].hits;
    const at = hits.findIndex((h) => h.score < score);
    if (at >= 0) hits.splice(at, 0, { entry, score });
    else if (hits.length < 5) hits.push({ entry, score });
    if (hits.length > 5) hits.pop();
  }
  return buckets
    .filter((b) => b.hits.length)
    .sort((a, b) => b.hits[0].score - a.hits[0].score);
}
export function highlights(title: string, query: string) {
  const tokens = normalize(query).split(" ");
  return title.split(/([\p{L}\p{N}]+)/u).map((text) => {
    const word = text.toLowerCase();
    const match = tokens.find((t) => word.includes(t));
    const start = match ? word.indexOf(match) : 0;
    const end = match
      ? start + match.length
      : tokens.some((t) => near(word, t))
        ? word.length
        : 0;
    return [text.slice(0, start), text.slice(start, end), text.slice(end)];
  });
}
