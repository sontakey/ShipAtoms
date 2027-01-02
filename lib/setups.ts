export type Setup = { name: string; values: string[] };
export const setupKey = (tool: string) => "shipatoms:setups:v1:" + tool;
export function recent(rows: Setup[], row: Setup) {
  return [row, ...rows.filter((r) => r !== row)].slice(0, 8);
}
export function loadSetups(
  key: string,
  count: number,
  valid: (v: string[]) => boolean,
  storage = () => window.localStorage,
) {
  try {
    const rows: unknown = JSON.parse(storage().getItem(key) ?? "[]");
    if (!Array.isArray(rows)) return [];
    return rows
      .filter(
        (r) =>
          typeof r?.name === "string" &&
          r.name.trim() &&
          r.name.length <= 80 &&
          Array.isArray(r.values) &&
          r.values.length === count &&
          r.values.every(
            (v: unknown) => typeof v === "string" && v.length <= 256,
          ) &&
          valid(r.values),
      )
      .slice(0, 8) as Setup[];
  } catch {
    return null;
  }
}
export function persistSetups(
  key: string,
  rows: Setup[],
  storage = () => window.localStorage,
) {
  try {
    if (rows.length) storage().setItem(key, JSON.stringify(rows));
    else storage().removeItem(key);
    return true;
  } catch {
    return false;
  }
}
