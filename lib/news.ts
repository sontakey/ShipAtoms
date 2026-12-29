import editions from "@/data/daily/editions.json";
import discoveries from "@/data/discoveries.json";
import curated from "@/data/news/items.json";

const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export const monthLabel = (month: string) =>
  new Date(month + "-01T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "America/Chicago",
  });
type Story = {
  title: string;
  category: string;
  summary: string;
  url: string;
  credit: string;
  repo?: string;
  post?: string;
  bench?: string;
  guide?: string;
  pick?: boolean;
  device?: string | null;
  time?: number;
};
const days = new Map<string, Story[]>();
function add(date: string, item: Story) {
  const rows = days.get(date) ?? [];
  if (
    item.repo &&
    rows.some((r) => r.repo?.toLowerCase() === item.repo!.toLowerCase())
  )
    return;
  rows.push(item);
  days.set(date, rows);
}
const github = (repo: string) => ({
  repo,
  url: "https://github.com/" + repo,
  credit: repo.split("/")[0],
});
for (const { date, items } of editions) {
  const best = items.reduce((a, b) => (a.score >= b.score ? a : b));
  items.forEach((i, k) =>
    add(date, {
      ...github(i.repo),
      title: i.name,
      category: i.category,
      device: i.device,
      summary: i.what
        .split(/(?<=[.!?])\s+/)
        .slice(0, 2)
        .join(" "),
      pick: i === best,
      post: i.evidence.find((e) => e.url.startsWith("https://x.com/"))?.url,
      bench: "/trends/daily/" + date + "#pick-" + (k + 1),
      guide: i.project ? "/projects/" + i.project : undefined,
    }),
  );
}
export function validateStory(item: (typeof curated)[number]) {
  const time = Date.parse(item.publishedAt);
  if (
    ![item.title, item.summary, item.category, item.source, item.credit].every(
      (s) => typeof s === "string" && s.trim(),
    ) ||
    !/^\d{4}-\d\d-\d\dT.*(?:Z|[+-]\d\d:\d\d)$/.test(item.publishedAt) ||
    !Number.isFinite(time) ||
    new Date(item.publishedAt.slice(0, 10) + "T00:00Z")
      .toISOString()
      .slice(0, 10) !== item.publishedAt.slice(0, 10) ||
    new URL(item.url).protocol !== "https:" ||
    new URL(item.url).hostname === "api.github.com"
  )
    throw Error("Invalid news item " + item.id);
  return time;
}
for (const item of curated) {
  const time = validateStory(item);
  add(calendar.format(time), {
    ...item,
    time,
    credit:
      item.credit === item.source
        ? item.credit
        : item.credit + " · " + item.source,
    guide: item.related,
  });
}
const earliest = editions.map((e) => e.date).sort()[0];
const relevance = (d: (typeof discoveries)[number]) =>
  Number(
    /robot|AI\b|voice|PCB|embedded|vision|fabrication/i.test(
      d.topics.join(" "),
    ),
  );
for (const d of [...discoveries].sort(
  (a, b) => relevance(b) - relevance(a) || (b.stars ?? 0) - (a.stars ?? 0),
)) {
  const id = d.post.match(/^https:\/\/x\.com\/\w+\/status\/(\d+)$/)?.[1];
  if (
    !id ||
    !d.name ||
    !d.summary ||
    d.archived ||
    /wireless|security|offensive|jamm|exploit|sniff|deauth|spoof|malware|pentest|attack|weapon|badusb|wifi|wi-fi/i.test(
      [d.repo, d.name, d.summary, ...d.topics].join(" "),
    )
  )
    continue;
  const time = Number(BigInt(id) >> 22n) + 1288834974657;
  const date = calendar.format(time);
  if (
    date < earliest ||
    (days.get(date)?.filter((r) => r.post && !r.bench).length ?? 0) >= 3
  )
    continue;
  add(date, {
    ...github(d.repo),
    time,
    title: d.name,
    category: d.topics[0] || "Hardware",
    summary: d.summary,
    post: d.post,
    guide: d.href,
  });
}
export const news = [...days]
  .sort(([a], [b]) => b.localeCompare(a))
  .map(([date, items]) => ({
    date,
    items: items.sort((a, b) => (b.time ?? 0) - (a.time ?? 0)),
  }));
export const months = [...new Set(news.map((d) => d.date.slice(0, 7)))];
