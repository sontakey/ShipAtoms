export type Build = {
  name: string;
  href: string;
  note: string;
  parts: string[];
  image?: string;
  missing?: string;
  reason?: string;
  level?: number;
  minutes?: number;
};
export const orders = [
  "Easiest first",
  "Hardest first",
  "Shortest first",
  "Longest first",
];
export function compare(a: Build, b: Build, order: string) {
  const key = orders.indexOf(order) < 2 ? "level" : "minutes";
  const x = a[key],
    y = b[key];
  if (x == null || y == null)
    return (
      Number(x == null) - Number(y == null) || a.name.localeCompare(b.name)
    );
  return (
    (x - y) * (orders.indexOf(order) % 2 ? -1 : 1) ||
    a.name.localeCompare(b.name)
  );
}
export function match(builds: Build[], owned: string[], order: string) {
  const ready: Build[] = [],
    near: Build[] = [];
  if (owned.length)
    for (const b of builds) {
      const missing = b.parts.filter((p) => !owned.includes(p));
      if (!missing.length) ready.push(b);
      else if (missing.length === 1 && b.parts.length > 1)
        near.push({ ...b, missing: missing[0] });
    }
  return [ready, near].map((list) => list.sort((a, b) => compare(a, b, order)));
}
export const key = "shipatoms.build-finder.v1";
export function restore(
  storage: Storage,
  options: string[],
  aliases: Record<string, string> = {},
) {
  const data: unknown = JSON.parse(storage.getItem(key) ?? "[]");
  if (!Array.isArray(data)) return [];
  return [
    ...new Set<string>(
      data
        .filter((x) => typeof x === "string")
        .map((x) => (Object.hasOwn(aliases, x) ? aliases[x] : x))
        .filter((x) => options.includes(x)),
    ),
  ];
}
export function save(storage: Storage, parts: string[]) {
  if (parts.length) storage.setItem(key, JSON.stringify(parts));
  else storage.removeItem(key);
}

import type * as catalog from "./finder-data";
export type Inventory = Pick<
  typeof catalog,
  | "devices"
  | "groups"
  | "aliases"
  | "labels"
  | "legacy"
  | "experiments"
  | "examples"
  | "hosts"
  | "leads"
  | "libraries"
>;
export function results(data: Inventory, owned: string[], order: string) {
  const { hosts, examples, experiments, leads, libraries } = data;
  // Each portable sketch needs any one eligible host. Show it once per bench.
  const selected = hosts.filter((h) => owned.includes(h));
  const portable = examples.flatMap((b) => {
    const sensor = b.parts[0];
    const hostsToShow = selected.length
      ? selected.slice(0, 1)
      : owned.includes(sensor)
        ? hosts
        : [];
    return hostsToShow
      .filter(
        (h) =>
          !experiments.some((e) => e.parts[0] === h && e.parts[1] === sensor),
      )
      .map((h) => ({
        ...b,
        parts: [h, sensor],
        reason: "I2C adaptation",
        href: b.href + "#" + h,
      }));
  });
  const [ready, near] = match([...experiments, ...portable], owned, order);
  const direct: Build[] = [],
    related: Build[] = [],
    family: Build[] = [],
    software: Build[] = [];
  const seen = new Set<string>();
  for (const l of leads) {
    const target = l.targets.find((x) => owned.includes(x)),
      device = l.related.find((x) => owned.includes(x)),
      chip = l.families.find((x) => owned.includes(x));
    const id = target || device || chip;
    if (!id) continue;
    const list = target ? direct : device ? related : family;
    list.push({
      ...l,
      parts: [id],
      note:
        l.note + (l.requirements ? " Hardware listed: " + l.requirements : ""),
      reason: target
        ? "Source or profile mention"
        : device
          ? "Catalog relationship"
          : "Family only",
    });
    if (!target && !device) continue;
    seen.add(l.href);
  }
  for (const l of libraries) {
    const id = l.related.find((x) => owned.includes(x));
    if (!id || seen.has(l.href)) continue;
    seen.add(l.href);
    software.push({ ...l, parts: [id], reason: "Software catalog" });
  }
  const lessons: Build[] = [
    {
      name: "Program a walking gait",
      href: "/lessons/microduck",
      parts: ["pollen-robotics-microduck"],
      note: "Inspect the 14 joints and change the motion in the 3D lesson.",
      reason: "Interactive lesson",
    },
    {
      name: "Animate a robot face",
      href: "/lessons/stackchan",
      parts: ["m5stack-stackchan"],
      note: "Explore the face display and edit an expression in your browser.",
      reason: "Interactive lesson",
    },
  ].filter((b) => owned.includes(b.parts[0]));
  return {
    ready,
    lessons,
    near,
    direct,
    related,
    software,
    family: family.filter((b) => !seen.has(b.href)),
  } as Record<string, Build[]>;
}
