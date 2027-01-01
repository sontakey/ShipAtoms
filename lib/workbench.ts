export const key = "shipatoms-workbench-v1";
export type Lists = { saved: string[]; recent: string[] };
export const empty: Lists = { saved: [], recent: [] };
export function paths(values: unknown) {
  return Array.isArray(values)
    ? [
        ...new Set<string>(
          values.filter(
            (x) =>
              typeof x === "string" &&
              /^\/projects\/[a-z0-9_-][a-z0-9._-]{0,180}$/.test(x),
          ),
        ),
      ]
    : [];
}
export function read(raw: string | null): Lists {
  try {
    const data = JSON.parse(raw || "{}");
    return {
      saved: paths(data.saved),
      recent: paths(data.recent).slice(0, 12),
    };
  } catch {
    return empty;
  }
}
export function visit(data: Lists, path: string) {
  return { ...data, recent: paths([path, ...data.recent]).slice(0, 12) };
}
export function merge(data: Lists, items: string[]) {
  return { ...data, saved: paths([...data.saved, ...items]) };
}
export function remove(data: Lists, path: string) {
  return { ...data, saved: data.saved.filter((x) => x !== path) };
}
export function shortlist(items: string[]) {
  return (
    "#shortlist=" +
    paths(items)
      .map((x) => x.slice(10))
      .join(",")
  );
}
export function shared(hash: string) {
  if (!hash.startsWith("#shortlist=") || hash.length > 200000) return [];
  return paths(
    hash
      .slice(11)
      .split(",")
      .map((x) => "/projects/" + x),
  );
}

export function toggleSaved(data: Lists, path: string) {
  return data.saved.includes(path) ? remove(data, path) : merge(data, [path]);
}

export const boardKey = "shipatoms-boards-v1";
export type Selection = { board: string; href?: string };
export function readBoards(raw: string | null): Selection[] {
  try {
    const rows: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(rows)) return [];
    const seen = new Set<string>();
    return rows
      .flatMap((row) => {
        if (typeof row?.board !== "string" || seen.has(row.board)) return [];
        seen.add(row.board);
        return [
          {
            board: row.board,
            href: typeof row.href === "string" ? row.href : undefined,
          },
        ];
      })
      .slice(0, 3);
  } catch {
    return [];
  }
}
export function selectBoard(rows: Selection[], board: string, href?: string) {
  // Browsing the board directory again keeps its most recent firmware.
  return [
    { board, href: href ?? rows.find((r) => r.board === board)?.href },
    ...rows.filter((r) => r.board !== board),
  ].slice(0, 3);
}

// Reinsert beside a surviving neighbor in the latest list.
export function restore(data: Lists, before: string[], path: string) {
  const pos = before.indexOf(path);
  if (pos < 0 || data.saved.includes(path)) return data;
  const saved = [...data.saved];
  const right = before.slice(pos + 1).find((x) => saved.includes(x));
  const left = before
    .slice(0, pos)
    .reverse()
    .find((x) => saved.includes(x));
  saved.splice(
    right
      ? saved.indexOf(right)
      : left
        ? saved.indexOf(left) + 1
        : Math.min(pos, saved.length),
    0,
    path,
  );
  return { ...data, saved };
}
export function readingList(rows: { name: string; href: string }[]) {
  return (
    "# ShipAtoms reading list\n\n" +
    rows
      .map(
        ({ name, href }) =>
          "- [" +
          name.replace(/[\\[\]]/g, "\\$&") +
          "](https://shipatoms.com" +
          href +
          ")\n",
      )
      .join("")
  );
}
