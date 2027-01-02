import {
  initial,
  templates,
  formatName,
  geometry,
  masks,
  samples,
  presets,
  type Design,
} from "./design";
import { designName, slotsFor, templateFor } from "./templates";
import type { Artwork } from "./artwork";

const SITE = "https://shipatoms.com";
export const studioPath = "/tools/pcb-art-studio";
export const ranges = {
  template: [0, templates.length - 1],
  sample: [0, samples.length - 1],
  diameter: [90, 100],
  width: [50, 200],
  height: [50, 200],
  scale: [25, 200],
  cropX: [-50, 50],
  cropY: [-50, 50],
  contrast: [40, 180],
  x: [0, 100],
  y: [0, 100],
  size: [1, 16],
  qrSize: [10, 40],
  bands: [2, 4],
  low: [0, 255],
  mid: [0, 255],
  high: [0, 255],
};
export const choices = {
  mask: Object.keys(masks),
  finish: ["ENIG Gold", "Lead-free HASL Silver"],
  corner: ["Bottom right", "Bottom left", "Top right", "Top left"],
  fit: ["Contain", "Cover"],
  engraving: ["Solid", "Hatch", "Crosshatch"],
  shape: ["None", "Frame", "Corners", "Circle", "Line"],
};
const fields = [
  "sample",
  "mask",
  "finish",
  "thin",
  "diameter",
  "width",
  "height",
  "hole",
  "sao",
  "chamfer",
  "ring",
  "stand",
  "low",
  "mid",
  "high",
  "bands",
  "invert",
  "scale",
  "fit",
  "title",
  "subtitle",
  "lines",
  "x",
  "y",
  "size",
  "shape",
  "qr",
  "corner",
  "qrSize",
  "light",
  "windows",
  "bites",
  "mark",
  "wideMargin",
  // Append only. Existing v2 URLs encode these fields by position.
  "contrast",
  "cropX",
  "cropY",
  "engraving",
  "clipCorners",
  "templateId",
  "inscriptions",
  "inks",
  "toggles",
] as const satisfies readonly (keyof Design)[];
export const textLimits = { title: 80, subtitle: 100, lines: 240, qr: 300 };
export function cleanText(s: string) {
  return s.replace(
    /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/gu,
    "",
  );
}

export function restoreDesign(value: unknown): Design {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Invalid design.");
  const data = value as Record<string, unknown>;
  const d = { ...initial };
  for (const key of ["template" as const, ...fields]) {
    if (!Object.hasOwn(data, key)) continue;
    const v = data[key];
    if (typeof v !== typeof initial[key]) throw Error("Invalid field.");
    if (typeof v === "object" && (!v || Array.isArray(v)))
      throw Error("Invalid personalization.");
    if (typeof v === "number") {
      if (key === "thin") {
        if (![0.8, 1, 1.6].includes(v)) throw Error("Invalid thickness.");
      } else {
        const [lo, hi] = ranges[key as keyof typeof ranges];
        if (!Number.isInteger(v) || v < lo || v > hi)
          throw Error("Setting outside the allowed range.");
      }
    }
    if (typeof v === "string") {
      if (key === "templateId") {
        if (v && !templateFor({ templateId: v }))
          throw Error("Unknown art template.");
      } else if (key in choices) {
        if (!choices[key as keyof typeof choices].includes(v))
          throw Error("Unknown finish or option.");
      } else if (
        v.length > textLimits[key as keyof typeof textLimits] ||
        cleanText(v) !== v
      )
        throw Error("Invalid text.");
    }
    Object.assign(d, { [key]: v });
  }
  const spec = templateFor(d);
  if (
    spec &&
    (d.template !== (spec.outline === "rounded" ? 5 : 3) ||
      d.sample !== (spec.sample ?? 0) ||
      d.bites ||
      d.mark ||
      d.qr ||
      d.title ||
      d.subtitle ||
      d.lines ||
      d.clipCorners !== (spec.outline === "chamfer"))
  )
    throw Error("Settings do not match this art template.");
  for (const [id, on] of Object.entries(d.toggles)) {
    if (typeof on !== "boolean" || !spec?.elements.some((e) => e.id === id))
      throw Error("Unknown template element.");
  }
  if (Object.keys(d.inscriptions).length || Object.keys(d.inks).length) {
    const { w, h } = geometry(d);
    const slots = slotsFor(d, w, h);
    for (const [id, value] of Object.entries(d.inscriptions)) {
      const slot = slots.find((s) => s.id === id);
      if (
        !slot ||
        typeof value !== "string" ||
        value.length > slot.max_chars ||
        cleanText(value) !== value ||
        /[\x00-\x1f]/.test(value)
      )
        throw Error("Invalid lettering.");
    }
    for (const [id, value] of Object.entries(d.inks)) {
      const slot = slots.find((s) => s.id === id);
      if (
        !slot ||
        (slot.fixed_ink && value !== slot.ink) ||
        (value !== "ink" && value !== "gold")
      )
        throw Error("Unknown lettering material.");
    }
  }
  return d;
}

function pack(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192)
    bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function unpack(value: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw Error("Invalid encoding.");
  const bin = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function serializeArt(art: Artwork) {
  return art.width + "x" + art.height + "." + pack(art.pixels);
}
export function parseArt(s: string): Artwork {
  if (typeof s !== "string" || s.length > 1_333_350)
    throw Error("Artwork is too large.");
  const pair = /^(\d{1,4})x(\d{1,4})\./.exec(s);
  if (!pair) throw Error("Invalid artwork.");
  const width = Number(pair[1]),
    height = Number(pair[2]);
  if (!width || width > 1000 || !height || height > 1000)
    throw Error("Invalid dimensions.");
  const pixels = unpack(s.slice(pair[0].length));
  if (pixels.length !== width * height) throw Error("Artwork is incomplete.");
  return { width, height, pixels };
}

// The version and plate number identify frozen defaults. Append-only field
// indexes avoid repeating setting names, even for a heavily edited board.
export function encodeDesign(d: Design) {
  const base = presets[d.template],
    diff: unknown[] = [];
  fields.forEach((key, i) => {
    const value = d[key];
    if (typeof value === "object") {
      if (Object.keys(value).length) diff.push(i, value);
    } else if (value !== base[key]) diff.push(i, value);
  });
  return (
    "v2" +
    d.template +
    (diff.length
      ? "_" + pack(new TextEncoder().encode(JSON.stringify(diff)))
      : "")
  );
}
export function parseDesign(code: string): Design {
  if (!code || typeof code !== "string" || code.length > 4096)
    throw Error("Invalid design link.");
  const v2 = /^v2([0-5])(?:_([a-zA-Z0-9_-]+))?$/.exec(code);
  if (v2 && !v2[2]) return { ...presets[+v2[1]] };
  const value = JSON.parse(
    new TextDecoder("utf8", { fatal: true }).decode(unpack(v2 ? v2[2] : code)),
  );
  if (!v2) {
    // Original links stored JSON diffs. Only business cards used "thin".
    const legacy = restoreDesign(value);
    if (legacy.template !== 0) legacy.thin = 1.6;
    return legacy;
  }
  if (
    !Array.isArray(value) ||
    value.length > fields.length * 2 ||
    value.length % 2 !== 0
  )
    throw Error("Invalid settings.");
  const patch: Record<string, unknown> = {};
  for (let i = 0; i < value.length; i += 2) {
    const id = value[i];
    if (!Number.isInteger(id) || !fields[id]) throw Error("Unknown setting.");
    patch[fields[id]] = value[i + 1];
  }
  return restoreDesign({ ...presets[+v2[1]], ...patch });
}
export function decodeDesign(code: string | null | undefined) {
  try {
    return parseDesign(code ?? "");
  } catch {
    return { ...initial };
  }
}

export function designSummary(d: Design) {
  const template = formatName(d);
  const label = designName(d) || template;
  const title =
    label + " · " + d.mask + " & " + d.finish + " PCB Art | ShipAtoms";
  const description =
    "Turn this " +
    template.toLowerCase() +
    " in 3D, remix the " +
    d.mask.toLowerCase() +
    " soldermask and " +
    d.finish +
    " artwork, or download the Gerbers.";
  return { template, label, title, description };
}

export function designSharePath(d: Design, code = encodeDesign(d)) {
  return studioPath + "/s/" + code;
}
export function designShareUrl(
  d: Design,
  utm?: { source: string; medium?: string; campaign?: string },
  origin = SITE,
  code?: string,
) {
  const url = origin.replace(/\/$/, "") + designSharePath(d, code);
  if (!utm) return url;
  return (
    url +
    "?" +
    new URLSearchParams({
      utm_source: utm.source,
      utm_medium: utm.medium || "social",
      utm_campaign: utm.campaign || "pcb_art_share",
    })
  );
}
export function designOgImageUrl(
  d: Design,
  origin = SITE,
  code = encodeDesign(d),
) {
  return origin.replace(/\/$/, "") + "/api/pcb-art-og?code=" + code;
}
export function xShareIntentUrl(d: Design, origin = SITE, code?: string) {
  const url = designShareUrl(d, { source: "x" }, origin, code);
  const text =
    "I made a " +
    d.mask.toLowerCase() +
    " and " +
    d.finish +
    " " +
    formatName(d).toLowerCase() +
    " in @ShipAtoms PCB Art Studio. Spin it in 3D or make it yours.";
  return "https://x.com/intent/tweet?" + new URLSearchParams({ text, url });
}
export function linkedinShareIntentUrl(
  d: Design,
  origin = SITE,
  code?: string,
) {
  return (
    "https://www.linkedin.com/sharing/share-offsite/?" +
    new URLSearchParams({
      url: designShareUrl(d, { source: "linkedin" }, origin, code),
    })
  );
}
