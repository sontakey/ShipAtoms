import { initial, templates, masks, type Design } from "./design";

const SITE = "https://shipatoms.com";

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string {
  const norm = code.replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm.length % 4 === 0 ? "" : "=".repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export function encodeDesign(d: Design): string {
  const diff: Record<string, unknown> = {};
  for (const key of Object.keys(initial) as (keyof Design)[]) {
    if (d[key] !== initial[key]) diff[key] = d[key];
  }
  return toBase64Url(JSON.stringify(diff));
}

export function decodeDesign(code: string | null | undefined): Design {
  if (!code || typeof code !== "string" || code.length > 4000) return { ...initial };
  try {
    const parsed = JSON.parse(fromBase64Url(code));
    if (!parsed || typeof parsed !== "object") return { ...initial };
    const out: Record<string, unknown> = { ...initial };
    for (const key of Object.keys(initial) as (keyof Design)[]) {
      const val = (parsed as Record<string, unknown>)[key];
      if (typeof val === typeof initial[key]) {
        if (key === "mask" && !(String(val) in masks)) continue;
        if (key === "finish" && val !== "ENIG Gold" && val !== "Lead-free HASL Silver") continue;
        if (key === "template" && (typeof val !== "number" || val < 0 || val >= templates.length)) continue;
        out[key] = typeof val === "string" && val.length > 300 ? val.slice(0, 300) : val;
      }
    }
    return out as Design;
  } catch {
    return { ...initial };
  }
}

export function designSummary(d: Design) {
  const template = templates[d.template] || templates[0];
  const label = d.title.trim() || template;
  const title = label + " — " + d.mask + " & " + d.finish + " PCB Art | ShipAtoms";
  const description =
    "Interactive 3D " +
    template.toLowerCase() +
    " PCB art with " +
    d.mask.toLowerCase() +
    " soldermask and " +
    d.finish +
    " finish. Spin in 3D, customize layers, and export Gerber files on ShipAtoms.";
  return { template, label, title, description };
}

export function designSharePath(d: Design): string {
  return "/tools/pcb-art-studio/s/" + encodeDesign(d);
}

export function designShareUrl(
  d: Design,
  utm?: { source: string; medium?: string; campaign?: string },
  origin = SITE,
): string {
  const base = origin.replace(/\/$/, "") + designSharePath(d);
  if (!utm) return base;
  const params = new URLSearchParams({
    utm_source: utm.source,
    utm_medium: utm.medium || "social",
    utm_campaign: utm.campaign || "pcb_art_share",
  });
  return base + "?" + params.toString();
}

export function designOgImageUrl(d: Design, origin = SITE): string {
  return origin.replace(/\/$/, "") + "/api/pcb-art-og?code=" + encodeDesign(d);
}

export function xShareIntentUrl(d: Design, origin = SITE): string {
  const { template, label } = designSummary(d);
  const url = designShareUrl(d, { source: "x", medium: "social", campaign: "pcb_art_share" }, origin);
  const text =
    "Designed a " +
    d.mask.toLowerCase() +
    " & " +
    d.finish +
    " PCB " +
    (d.title.trim() ? '"' + label + '" ' : "") +
    template.toLowerCase() +
    " in 3D with @ShipAtoms PCB Art Studio. Spin it in 3D or export the Gerbers:";
  return "https://x.com/intent/tweet?" + new URLSearchParams({ text, url }).toString();
}

export function linkedinShareIntentUrl(d: Design, origin = SITE): string {
  const url = designShareUrl(d, { source: "linkedin", medium: "social", campaign: "pcb_art_share" }, origin);
  return "https://www.linkedin.com/sharing/share-offsite/?" + new URLSearchParams({ url }).toString();
}
