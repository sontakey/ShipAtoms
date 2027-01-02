import catalogue from "../../data/pcb-art-templates.json";
import type { Design, Point } from "./design";

export type Box = { x: number; y: number; w: number; h: number };
export type Slot = {
  id: string;
  label: string;
  side: "front" | "back";
  center_mm: Point;
  text_area_width_mm: number;
  clear_height_mm?: number;
  box_mm?: Box;
  font_size_mm: number;
  max_chars: number;
  ink: "gold" | "ink";
  fixed_ink?: boolean;
  example: string;
};
export type Element = {
  id: string;
  label: string;
  default: boolean;
  back?: boolean;
  hole?: boolean;
  bare?: boolean;
};
export type ArtTemplate = {
  id: string;
  name: string;
  size_mm: Point;
  outline: "chamfer" | "rounded" | "die-cut";
  mask: string;
  finish: "ENIG";
  text_slots: Slot[];
  elements: Element[];
  nfc_keepout_mm?: Box;
  holes?: { id: string; x: number; y: number; r: number }[];
  sample?: number;
  sha256?: string;
  summary?: string;
  tone?: "sage" | "peach" | "sky" | "linen";
  zodiac?: string;
  code?: string;
  feature?: number;
  copper_edge_mm?: number;
  rules?: {
    min_copper_width_mm: number;
    min_copper_gap_mm: number;
    min_silk_width_mm: number;
    copper_to_edge_mm: number;
  };
  price_estimates_usd?: { 5: number; 50: number };
  photo_angle?: boolean;
};
export const artTemplates = catalogue as unknown as ArtTemplate[];
export const templateFor = (d: Pick<Design, "templateId">) =>
  d.templateId ? artTemplates.find((t) => t.id === d.templateId) : undefined;
export const enabled = (d: Design, e: Element) => d.toggles[e.id] ?? e.default;
export const slotInk = (d: Design, s: Slot) =>
  s.fixed_ink ? s.ink : (d.inks[s.id] ?? s.ink);
export const hasText = (d: Design) =>
  !!(
    d.title ||
    d.subtitle ||
    d.lines ||
    Object.values(d.inscriptions).some(Boolean)
  );
export const designName = (d: Design) => {
  const spec = templateFor(d);
  return (
    d.title.trim() ||
    (spec && (d.inscriptions[spec.text_slots[0].id]?.trim() || spec.name))
  );
};

// Slot coordinates are always reader-facing. Only the final back plate is
// mirrored. Plain boards use a centered block clear of hardware and the logo.
export function slotsFor(d: Design, w: number, h: number): Slot[] {
  const slots = templateFor(d)?.text_slots ?? [];
  if (slots.some((s) => s.side === "back")) return slots;
  const width = Math.min(w * 0.72, 80);
  const lines = [
    ["maker", "Maker mark", 18],
    ["back_edition_no", "Edition", 16],
    ["back_message", "Message", 32],
  ] as const;
  return [
    ...slots,
    ...lines.map(([id, label, max_chars], index): Slot => ({
      id,
      label,
      max_chars,
      side: "back",
      ink: "ink",
      example: "",
      center_mm: [w / 2, h / 2 + (index - 1) * 6],
      text_area_width_mm: width,
      font_size_mm: index === 0 ? 4 : 3,
    })),
  ];
}

// Inscribed plates are frozen to the supplied shape. Leaving a plate must
// also release the attached component and text IDs. Generic back text travels
// between ordinary formats, where the slots resize with the board.
export const emptyPersonalization = {
  templateId: "",
  inscriptions: {} as Record<string, string>,
  inks: {} as Record<string, "gold" | "ink">,
  toggles: {} as Record<string, boolean>,
};
