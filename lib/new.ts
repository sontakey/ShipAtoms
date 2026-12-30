import { index } from "./index";
import { projects } from "./catalog";
import { software, products, repoPath, productPath } from "./bench";
import { projects as firmware, appPath, browserFlashable } from "./flash";
import hub from "@/data/flash-hub.json";
import discoveries from "@/data/discoveries.json";
import firstListed from "@/data/first-listed.json";
import registry from "@/data/page-dates.json";

export type Addition = {
  href: string;
  name: string;
  kind: string;
  date: string;
  basis: string;
  specs: string[];
};
// First sightings in Git supplement editorial dates without reclassifying repository pages as articles.
const listings: Record<string, string> = firstListed;
const dates: Record<string, string[]> = registry;
const rows = new Map<string, Addition>();
function add(
  href: string,
  kind: string,
  specs: (string | null | undefined)[],
  fallback = "",
  basis = "Updated",
) {
  const page = index.get(href);
  if (!page || rows.has(href)) return;
  const published = dates[href]?.[0] ?? listings[href];
  rows.set(href, {
    href,
    kind,
    name: page.name,
    date: published || fallback.slice(0, 10),
    basis: published ? "Added" : fallback ? basis : "Undated",
    specs: specs.filter(
      (s): s is string =>
        !!s && !["NOASSERTION", "Not stated", "Unverified"].includes(s),
    ),
  });
}
const stars = (n: number) =>
  n.toLocaleString("en-US") + (n === 1 ? " GitHub star" : " GitHub stars");
for (const [id, p] of Object.entries(firmware)) {
  const targets = hub.entries.filter((e) => e.project === id);
  const boards = [
    ...new Set(
      targets.map((e) => hub.boards.find((b) => b.slug === e.board)?.name),
    ),
  ];
  const repo = projects.find(
    (x) => x.url.toLowerCase() === p.repo.toLowerCase(),
  );
  add(
    appPath(p),
    "Firmware",
    [
      boards.slice(0, 2).join(", ") +
        (boards.length > 2 ? " +" + (boards.length - 2) : ""),
      p.license,
      browserFlashable.has(id) ? "Browser flash available" : "",
      repo && stars(repo.stars),
    ],
    hub.verified,
    "Verified",
  );
}
for (const p of software)
  add(
    repoPath(p),
    "Software",
    [
      products.find((board) => board.slug === p.compatibleHardware[0])?.name,
      p.language,
      p.license,
      stars(p.stars),
    ],
    p.pushedAt,
  );
for (const p of products) add(productPath(p), "Hardware", [p.brand, p.chip]);
for (const p of projects)
  add(
    "/projects/" + p.slug,
    "Projects",
    [...p.chips.slice(0, 2), p.license, stars(p.stars)],
    p.pushed,
  );
for (const d of discoveries) {
  const hardware = [...(d.chips ?? []), ...(d.devices ?? [])];
  add(
    d.href,
    "Projects",
    [
      ...(hardware.length ? hardware : d.topics).slice(0, 2),
      d.license,
      typeof d.stars === "number" ? stars(d.stars) : undefined,
    ],
    d.date,
  );
}
const all = [...rows.values()].sort(
  (a, b) => b.date.localeCompare(a.date) || a.href.localeCompare(b.href),
);
const counts = new Map<string, number>();
export const additions = all.filter((row) => {
  const n = counts.get(row.kind) ?? 0;
  counts.set(row.kind, n + 1);
  return n < 20;
});
