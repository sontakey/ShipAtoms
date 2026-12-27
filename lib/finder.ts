export type Build = {
  name: string;
  href: string;
  note: string;
  parts: string[];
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
        near.push({ ...b, note: "Missing: " + missing[0] });
    }
  return [ready, near].map((list) => list.sort((a, b) => compare(a, b, order)));
}
export const key = "shipatoms.build-finder.v1";
export function restore(storage: Storage, options: string[]) {
  const data: unknown = JSON.parse(storage.getItem(key) ?? "[]");
  if (!Array.isArray(data)) return [];
  return [...new Set<string>(data.filter((x) => options.includes(x)))];
}
export function save(storage: Storage, parts: string[]) {
  if (parts.length) storage.setItem(key, JSON.stringify(parts));
  else storage.removeItem(key);
}
