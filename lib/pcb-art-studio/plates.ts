import { unzlibSync } from "fflate";
import packed from "../../data/pcb-art-plates.json";
import type { Design, Point } from "./design";
import { enabled, slotInk, type ArtTemplate } from "./templates";

type Entry = {
  front: string;
  back?: string;
  under?: string;
  outline?: number[][];
};
const plates: Record<string, Entry> = packed;
const decode = (s: string) =>
  unzlibSync(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
function unpack(id: string) {
  const { front, back, under } = plates[id];
  return {
    id,
    front: decode(front),
    back: back ? decode(back) : undefined,
    under: under ? decode(under) : undefined,
  };
}
let last: ReturnType<typeof unpack> | undefined;
export function readPlate(t: ArtTemplate, d: Design, W: number, H: number) {
  if (last?.id !== t.id) last = unpack(t.id);
  const { front, back, under } = last;
  if ([front, back, under].some((film) => film && film.length !== W * H))
    throw Error("The artwork and board shape do not match.");
  const on = [true, ...t.elements.map((e) => enabled(d, e))];
  const cells = front.map((n, i) => (on[n >> 3] ? n & 7 : (under?.[i] ?? 0)));
  const rear = back?.map((n) => (on[n >> 3] ? n & 7 : 0));
  // Leave the vector-derived sample lettering alone until its own slot
  // changes. Clear inside the plaque only, preserving frames and neighbours.
  for (const s of t.text_slots) {
    const board = s.side === "back" ? rear : cells;
    const custom = d.inscriptions[s.id]?.trim();
    if (
      !board ||
      (!s.example && !(s.clear_height_mm && custom)) ||
      (!custom && !d.inks[s.id])
    )
      continue;
    const [cx, cy] = s.center_mm;
    // The slot box includes its decorative double rule. Replace only the
    // letter band, including any descenders, never the whole box.
    const height =
      s.clear_height_mm ??
      Math.min(s.font_size_mm * 1.18, (s.box_mm?.h ?? Infinity) - 0.5);
    const half = s.text_area_width_mm / 2;
    for (
      let j = Math.max(0, Math.floor((cy - height / 2) * 5));
      j < Math.min(H, Math.ceil((cy + height / 2) * 5));
      j++
    )
      for (
        let i = Math.max(0, Math.floor((cx - half) * 5));
        i < Math.min(W, Math.ceil((cx + half) * 5));
        i++
      ) {
        const k = j * W + (s.side === "back" ? W - i - 1 : i);
        if (custom) board[k] = 0;
        else if (board[k] === 2 || board[k] === 3)
          board[k] = slotInk(d, s) === "gold" ? 2 : 3;
      }
  }
  return { cells, rear };
}

// Index the actual closed KiCad path once. Rows provide ray crossings and
// bins localise the distance query used by the bevel, edge check and OG image.
// Clearance is conservative beyond the 3 mm search radius.
function indexContour(id: string) {
  const outline = plates[id].outline as Point[];
  if (!outline?.length) throw Error("Missing router contour.");
  const rows = new Map<number, number[]>(),
    bins = new Map<number, number[]>();
  function add(map: Map<number, number[]>, key: number, i: number) {
    const list = map.get(key);
    if (list) list.push(i);
    else map.set(key, [i]);
  }
  const step = 3;
  for (let i = 1; i < outline.length; i++) {
    const [x, y] = outline[i - 1],
      [u, v] = outline[i];
    const lo = Math.floor(Math.min(y, v) / step),
      hi = Math.floor(Math.max(y, v) / step);
    for (let j = lo; j <= hi; j++) add(rows, j, i);
    for (let j = lo - 1; j <= hi + 1; j++)
      for (
        let k = Math.floor(Math.min(x, u) / step) - 1;
        k <= Math.floor(Math.max(x, u) / step) + 1;
        k++
      )
        add(bins, j * 4096 + k, i);
  }
  const distanceAt = (x: number, y: number) => {
    const row = Math.floor(y / step);
    let inside = false,
      distance = step * step;
    for (const i of rows.get(row) ?? []) {
      const [a, b] = outline[i - 1],
        [c, e] = outline[i];
      if (b > y !== e > y && x < a + ((y - b) * (c - a)) / (e - b))
        inside = !inside;
    }
    for (const i of bins.get(row * 4096 + Math.floor(x / step)) ?? []) {
      const [a, b] = outline[i - 1],
        [c, e] = outline[i],
        u = c - a,
        v = e - b;
      const t = Math.max(
        0,
        Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1)),
      );
      distance = Math.min(
        distance,
        (x - a - t * u) ** 2 + (y - b - t * v) ** 2,
      );
    }
    return (inside ? 1 : -1) * Math.sqrt(distance);
  };
  // All editable films use the same fixed cell centers, irrespective of the
  // lettering or holes. Reuse their distances across subsequent keystrokes.
  const width = Math.ceil(Math.max(...outline.map((p) => p[0])) * 5);
  const samples = new Float32Array(
    width * Math.ceil(Math.max(...outline.map((p) => p[1])) * 5),
  );
  function edge(x: number, y: number) {
    const i = Math.round(x * 5 - 0.5),
      j = Math.round(y * 5 - 0.5);
    if (
      i >= 0 &&
      j >= 0 &&
      i < width &&
      j * width < samples.length &&
      Math.abs(x * 5 - i - 0.5) < 1e-6 &&
      Math.abs(y * 5 - j - 0.5) < 1e-6
    )
      return (samples[j * width + i] ||= distanceAt(x, y));
    return distanceAt(x, y);
  }
  return { outline, edge };
}
const indexes = new Map<string, ReturnType<typeof indexContour>>();
export function contour(id: string) {
  if (!indexes.has(id)) indexes.set(id, indexContour(id));
  return indexes.get(id)!;
}
