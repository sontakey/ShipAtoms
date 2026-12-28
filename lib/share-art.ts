export function xml(value: string) {
  return value
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
function clip(value: string, n: number) {
  return xml(value.length > n ? value.slice(0, n - 3) + "..." : value);
}
function voxel(x: number, y: number, top: string, left: string, right: string) {
  return `<g transform="translate(${x} ${y})"><path fill="${top}" d="M0 0l10 5-10 5-10-5Z"/><path fill="${left}" d="M-10 5l10 5v11l-10-5Z"/><path fill="${right}" d="M10 5L0 10v11l10-5Z"/></g>`;
}
const mint = ["#b3f6d9", "#65ceab", "#34876c"] as const;
export const mark =
  voxel(12, 12, ...mint) +
  voxel(34, 12, "#ffe0be", "#f6b387", "#cf7959") +
  voxel(23, 18, "#deecda", "#a2c3ab", "#658d78") +
  voxel(23, 0, ...mint);
export function badge(name: string, dark: boolean) {
  const ink = dark ? "#ecfff4" : "#163d32";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="64" viewBox="0 0 320 64"><title>Featured on ShipAtoms: ${xml(name)}</title><rect x=".5" y=".5" width="319" height="63" rx="12" stroke="${dark ? "#527967" : "#accaba"}" fill="${dark ? "#142e27" : "#f4fbf6"}"/><g transform="translate(10 12)">${mark}</g><g fill="${ink}" font-family="Switzer,Arial,sans-serif"><text x="66" y="27" font-size="17" font-weight="600">Featured on ShipAtoms</text><text x="66" y="47" font-family="IBM Plex Mono,monospace" font-size="13">${clip(name, 29)}</text></g></svg>`;
}
export const artCache = "public, max-age=3600, s-maxage=86400";
