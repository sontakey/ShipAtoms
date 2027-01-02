// Direct checkout catalog: gold-finished (ENIG) boards, bundles and add-ons.
// Prices are in US cents. The server prices every cart from this file and
// never trusts a client amount. Shared by server routes and the cart UI.
import audit from "../../data/pcb-art-gerber-audit.json";
import { artTemplates } from "../pcb-art-studio/templates";
import { enigEstimate } from "../pcb-art-studio/fabricators";
import {
  findListed,
  originalImage,
  originalPath,
  originalTitle,
  originalZip,
  zodiacSet,
  type Original,
} from "../pcb-art-studio/originals";

export const currency = "usd";
export const EDITION_SIZE = 250;
export const FREE_SHIPPING_CENTS = 7500;
export const US_SHIPPING_CENTS = 695;
export const INTL_SHIPPING_CENTS = 1695;
export const GIFT_NOTE_MAX = 200;
export const MAX_QUANTITY = 10;
export const MAX_LINES = 30;
export const RECOVERY_CODE = "LAUNCH15";
// Stands, sleeves and clasps have no supplier yet. Keep them off until they do.
export const addonsEnabled = process.env.NEXT_PUBLIC_CHECKOUT_ADDONS === "true";
// No pipeline yet builds and checks Gerbers with a customer's text, so
// direct checkout sells the design as drawn. DIY remixes are unaffected.
export const personalizationEnabled = false;
export const customerLabel = "Gold-finished collector board";
export const editionNote = "Numbered edition certificate included";
export const shippingCountries = [
  "US",
  "CA",
  "GB",
  "AU",
  "DE",
  "FR",
  "JP",
  "SG",
  "NL",
  "SE",
] as const;
export const leadTime = {
  fabDays: "5 to 10 business days",
  usTransit: "3 to 5 days",
};

type Kind = "card" | "shaped" | "ornament";
export const retail: Record<Kind, { cents: number; label: string }> = {
  card: { cents: 2900, label: "Trading card" },
  shaped: { cents: 3400, label: "Shaped art board" },
  ornament: { cents: 4900, label: "Ornament" },
};

const zodiacSlugs = zodiacSet.map((slot) => slot.item!.slug);
const kinds: Record<string, Kind> = {
  ...Object.fromEntries(zodiacSlugs.map((slug) => [slug, "card" as const])),
  "fire-goat-card": "card",
  "crescent-moon-pagoda": "shaped",
  "koi-lotus-pendant": "shaped",
  "hill-country-ridges": "shaped",
  "texas-bluebonnet-badge": "shaped",
  "ginkgo-leaf-veins": "shaped",
  "fire-goat-ornament": "ornament",
};

// Personalization: one line of gold text in the board's main text slot.
// Release limits come from each board's template.json.
const releaseSlots: Record<string, number> = {
  "fire-goat-card": 12,
  "fire-goat-ornament": 13,
  "crescent-moon-pagoda": 13,
  "ginkgo-leaf-veins": 8,
  "hill-country-ridges": 13,
  "koi-lotus-pendant": 6,
  "texas-bluebonnet-badge": 7,
};
export function nameLimit(slug: string) {
  const t = artTemplates.find((x) => x.id === slug);
  return t ? t.text_slots[0]?.max_chars : releaseSlots[slug];
}
const allowedText = /^[A-Z0-9 &.'-]*$/;
export function cleanName(slug: string, raw: unknown) {
  if (raw == null || raw === "") return { ok: true as const, value: "" };
  if (typeof raw !== "string") return { ok: false as const };
  const value = raw.trim().replace(/\s+/g, " ").toUpperCase();
  const limit = nameLimit(slug);
  if (!limit || value.length > limit || !allowedText.test(value))
    return { ok: false as const };
  return { ok: true as const, value };
}

type AuditBoard = { sellable: boolean; reasons: string[]; sha256: string };
const boards = (audit as { boards: Record<string, AuditBoard> }).boards;
export const auditDate = (audit as { checked: string }).checked;

export type Design = {
  sku: string;
  slug: string;
  kind: Kind;
  name: string;
  item: Original;
  cents: number;
  fabFiveCents: number;
  sellable: boolean;
  blocked: string[];
  image: string;
  // JPEG for Stripe Checkout and email, which may not render WebP.
  photo: string;
  href: string;
  zip: string;
};

function fabFive(item: Original) {
  const t = artTemplates.find((x) => x.id === item.slug);
  const listed = t?.price_estimates_usd?.[5];
  if (listed) return Math.round(listed * 100);
  const w = item.render?.w ?? t?.size_mm[0] ?? 100;
  const h = item.render?.h ?? t?.size_mm[1] ?? 100;
  return Math.round(enigEstimate(w, h) * 100);
}

export function designFor(slug: string): Design | undefined {
  const kind = kinds[slug];
  const item = findListed(slug);
  if (!kind || !item) return;
  const board = boards[slug];
  const blocked = !board
    ? ["No Gerber audit on file"]
    : board.sellable
      ? []
      : board.reasons;
  return {
    sku: "design:" + slug,
    slug,
    kind,
    name: originalTitle(item),
    item,
    cents: retail[kind].cents,
    fabFiveCents: fabFive(item),
    sellable: blocked.length === 0,
    blocked,
    image: originalImage(item, "card"),
    photo: "/pcb-art/checkout/" + slug + ".jpg",
    href: originalPath(item),
    zip: originalZip(item),
  };
}
export const designs = Object.keys(kinds)
  .map(designFor)
  .filter((d): d is Design => !!d);
export const sellableDesigns = designs.filter((d) => d.sellable);

export type Bundle = {
  sku: string;
  id: string;
  name: string;
  summary: string;
  cents: number;
  components: string[];
};
export const bundles: Bundle[] = [
  {
    sku: "bundle:zodiac-set",
    id: "zodiac-set",
    name: "Complete 12-Card Zodiac Collector Set",
    summary:
      "All 12 zodiac cards, each with its own numbered certificate.",
    cents: 24900,
    components: zodiacSlugs,
  },
  {
    sku: "bundle:fire-goat-duo",
    id: "fire-goat-duo",
    name: "Lunar New Year Fire Goat Duo",
    summary: "The Fire Goat Ornament and the Fire Goat Card.",
    cents: 6800,
    components: ["fire-goat-ornament", "fire-goat-card"],
  },
  {
    sku: "bundle:shaped-trio",
    id: "shaped-trio",
    name: "Shaped Art Trio",
    summary: "Koi Pendant, Crescent Moon and Hill Country.",
    cents: 8900,
    components: [
      "koi-lotus-pendant",
      "crescent-moon-pagoda",
      "hill-country-ridges",
    ],
  },
];
export function bundleValue(bundle: Bundle) {
  return bundle.components.reduce(
    (sum, slug) => sum + (designFor(slug)?.cents ?? 0),
    0,
  );
}
export const bundleSavings = (bundle: Bundle) =>
  bundleValue(bundle) - bundle.cents;
export const bundleSellable = (bundle: Bundle) =>
  bundle.components.every((slug) => designFor(slug)?.sellable);

export type Addon = { sku: string; id: string; name: string; cents: number };
const allAddons: Addon[] = [
  {
    sku: "addon:stand",
    id: "stand",
    name: "Clear acrylic display stand",
    cents: 600,
  },
  {
    sku: "addon:sleeve",
    id: "sleeve",
    name: "Matte black foil gift sleeve",
    cents: 500,
  },
  {
    sku: "addon:clasp",
    id: "clasp",
    name: "Gold-plated pendant clasp or key ring",
    cents: 400,
  },
];

export const addons: Addon[] = addonsEnabled ? allAddons : [];

export type Product =
  | { type: "design"; sku: string; name: string; cents: number; design: Design }
  | { type: "bundle"; sku: string; name: string; cents: number; bundle: Bundle }
  | { type: "addon"; sku: string; name: string; cents: number; addon: Addon };
export function productFor(sku: string): Product | undefined {
  if (sku.startsWith("design:")) {
    const design = designFor(sku.slice(7));
    if (design)
      return { type: "design", sku, name: design.name, cents: design.cents, design };
  }
  const bundle = bundles.find((b) => b.sku === sku);
  if (bundle)
    return { type: "bundle", sku, name: bundle.name, cents: bundle.cents, bundle };
  const addon = allAddons.find((a) => a.sku === sku);
  if (addon)
    return { type: "addon", sku, name: addon.name, cents: addon.cents, addon };
}
export function sellable(product: Product) {
  if (product.type === "design") return product.design.sellable;
  if (product.type === "bundle") return bundleSellable(product.bundle);
  return addonsEnabled;
}

export type CartLine = { sku: string; quantity: number; name?: string };
export type PricedLine = {
  sku: string;
  name: string;
  quantity: number;
  unitCents: number;
  totalCents: number;
  personalization: string;
  // Designs this line ships, one entry per board, for edition numbers.
  boards: string[];
};
export type PricedCart = {
  lines: PricedLine[];
  subtotalCents: number;
  hasBoard: boolean;
};

export class CartError extends Error {}

// Validate and price a cart entirely from the catalog.
export function priceCart(input: unknown): PricedCart {
  if (!Array.isArray(input) || input.length === 0)
    throw new CartError("Your cart is empty.");
  if (input.length > MAX_LINES) throw new CartError("Too many cart lines.");
  const lines: PricedLine[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") throw new CartError("Bad cart line.");
    const { sku, quantity, name } = raw as Record<string, unknown>;
    if (typeof sku !== "string") throw new CartError("Bad cart line.");
    const product = productFor(sku);
    if (!product) throw new CartError("Unknown item: " + sku);
    if (!sellable(product))
      throw new CartError(product.name + " is not available yet.");
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    )
      throw new CartError("Choose 1 to " + MAX_QUANTITY + " of each item.");
    let personalization = "";
    if (name != null && name !== "") {
      if (!personalizationEnabled)
        throw new CartError("Custom names are not available for direct orders yet.");
      if (product.type !== "design")
        throw new CartError("Only single boards can be personalized.");
      const clean = cleanName(product.design.slug, name);
      if (!clean.ok)
        throw new CartError(
          "Use up to " +
            nameLimit(product.design.slug) +
            " letters, numbers, spaces or & . ' - for " +
            product.name +
            ".",
        );
      personalization = clean.value;
    }
    const perUnit =
      product.type === "design"
        ? [product.design.slug]
        : product.type === "bundle"
          ? product.bundle.components
          : [];
    lines.push({
      sku,
      name: product.name + (personalization ? " · " + personalization : ""),
      quantity,
      unitCents: product.cents,
      totalCents: product.cents * quantity,
      personalization,
      boards: Array.from({ length: quantity }, () => perUnit).flat(),
    });
  }
  const hasBoard = lines.some((l) => l.boards.length > 0);
  if (!hasBoard) throw new CartError("Add a board before checking out.");
  return {
    lines,
    subtotalCents: lines.reduce((sum, l) => sum + l.totalCents, 0),
    hasBoard,
  };
}

export type ShippingChoice = {
  id: "free_us" | "us_standard" | "international";
  label: string;
  cents: number;
};
export function shippingOptions(subtotalCents: number): ShippingChoice[] {
  const us: ShippingChoice =
    subtotalCents >= FREE_SHIPPING_CENTS
      ? { id: "free_us", label: "Free US shipping", cents: 0 }
      : { id: "us_standard", label: "US standard", cents: US_SHIPPING_CENTS };
  return [
    us,
    { id: "international", label: "International", cents: INTL_SHIPPING_CENTS },
  ];
}
export function freeShippingProgress(subtotalCents: number) {
  const remaining = Math.max(0, FREE_SHIPPING_CENTS - subtotalCents);
  return {
    remaining,
    percent: Math.min(100, Math.round((subtotalCents / FREE_SHIPPING_CENTS) * 100)),
    free: remaining === 0,
  };
}

// Designs that look alike to a buyer. Never cross-sell one look-alike
// beside another, or beside one already in the order.
const lookAlike: Record<string, string> = {
  "fire-goat-card": "fire-goat",
  "sa-z08-goat": "fire-goat",
  "fire-goat-ornament": "fire-goat",
};
const family = (slug: string) => lookAlike[slug] ?? slug;

// Cross-sell: boards that pair with what the customer bought.
export function companions(slugs: string[], count = 3): Design[] {
  const taken = new Set(slugs.map(family));
  const kindsOwned = new Set(
    slugs.map((s) => kinds[s]).filter(Boolean) as Kind[],
  );
  const score = (d: Design) =>
    (kindsOwned.has(d.kind) ? 0 : 2) +
    (d.slug.startsWith("fire-goat") ? 1 : 0);
  const picks: Design[] = [];
  for (const d of [...sellableDesigns].sort((a, b) => score(b) - score(a))) {
    if (picks.length >= count) break;
    if (taken.has(family(d.slug))) continue;
    taken.add(family(d.slug));
    picks.push(d);
  }
  return picks;
}

export const money = (cents: number) =>
  "$" + (cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));
export const editionLabel = (n: number) =>
  "#" + String(n).padStart(3, "0") + " / " + EDITION_SIZE;

// Compact cart for recovery links: sku~quantity~name, joined by commas.
export function encodeCart(lines: { sku: string; quantity: number; personalization?: string; name?: string }[]) {
  return lines
    .map((l) => [l.sku, l.quantity, l.personalization ?? ""].join("~").replace(/~$/, ""))
    .join(",");
}
export function decodeCart(raw: string): CartLine[] {
  return raw
    .split(",")
    .slice(0, MAX_LINES)
    .map((part) => {
      const [sku, q, name] = part.split("~");
      const quantity = Number(q);
      return { sku, quantity, ...(name ? { name } : {}) };
    })
    .filter(
      (l) =>
        productFor(l.sku) &&
        Number.isInteger(l.quantity) &&
        l.quantity >= 1 &&
        l.quantity <= MAX_QUANTITY,
    );
}
