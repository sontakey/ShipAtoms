import { geometry, starterPresets, starterPosters, formatName } from "./design";
import { slotsFor } from "./templates";
import {
  originalImage,
  originalPath,
  originalTitle,
  originator,
  type Original,
} from "./originals";

// Resolve dimensions and material labels from the editor, not a second
// product database. Gallery clients only receive the compact display data.
export function printFor(item: Original) {
  if (item.render) return renderPrint(item, item.render);
  const d = starterPresets[item.starter];
  const { w, h } = geometry(d);
  const poster = "/pcb-art/cards/" + starterPosters[item.starter];
  const front = item.archive ? originalImage(item) : poster + ".webp";
  const small = item.archive
    ? originalImage(item, "card")
    : poster + "-medium.webp";
  const sourceWidth = item.zodiac
    ? 745
    : !item.archive
      ? 1344
      : h > w
        ? 1320
        : 1226;
  return {
    item,
    front,
    small,
    srcSet:
      small +
      (item.archive ? " 720w, " : " 640w, ") +
      front +
      " " +
      sourceWidth +
      "w",
    w,
    h,
    thickness: d.thin,
    format: formatName(d),
    back: originalImage(item, "back"),
    slots: [
      ...(d.templateId ? [] : ["Title", "Subtitle", "QR"]),
      ...slotsFor(d, w, h).map((s) => s.label),
    ].join(" · "),
    mask: d.mask,
    finish: d.finish,
    silk: d.mask === "White" ? "Black" : "White",
    label:
      w +
      " × " +
      h +
      " mm · " +
      d.mask +
      " · " +
      (d.finish === "ENIG Gold" ? "ENIG Gold" : "HASL Silver"),
    alt:
      originalTitle(item) +
      " on " +
      (item.archive?.mask || d.mask).toLowerCase() +
      " with " +
      d.finish,
  };
}
function renderPrint(item: Original, r: NonNullable<Original["render"]>) {
  const front = originalImage(item);
  const small = originalImage(item, "card");
  return {
    item,
    front,
    small,
    srcSet: small + " " + r.card[0] + "w, " + front + " " + r.front[0] + "w",
    w: r.w,
    h: r.h,
    thickness: 1.6,
    format: r.shape,
    back: front,
    slots: r.slots.join(" · "),
    mask: r.mask,
    finish: "ENIG Gold",
    silk: r.mask === "White" ? "Black" : "White",
    label: r.w + " × " + r.h + " mm · " + r.mask + " · ENIG Gold",
    alt: originalTitle(item) + " on " + r.mask.toLowerCase() + " with ENIG Gold",
  };
}
export type Print = ReturnType<typeof printFor>;
export function printSchema(item: Original, base: string) {
  const work = printFor(item);
  const url = base + originalPath(item);
  return {
    "@type": "CreativeWork",
    "@id": url + "#art",
    url,
    name: originalTitle(item),
    description: item.summary,
    creator: { "@type": "Organization", name: originator, url: base },
    material: ["FR-4", "Copper", work.finish],
    image: {
      "@type": "ImageObject",
      contentUrl: base + work.front,
      caption: work.alt,
    },
  };
}
