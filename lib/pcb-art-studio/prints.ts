import { geometry, starterPresets, starterPosters, templates } from "./design";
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
  const d = starterPresets[item.starter];
  const { w, h } = geometry(d);
  const poster = "/pcb-art/cards/" + starterPosters[item.starter];
  const front = item.archive ? originalImage(item) : poster + ".webp";
  const small = item.archive
    ? originalImage(item, "card")
    : poster + "-medium.webp";
  return {
    item,
    front,
    small,
    w,
    h,
    thickness: d.thin,
    format: templates[d.template],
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
