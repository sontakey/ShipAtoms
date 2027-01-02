// Checkout Session metadata is the order record when no database is set up.
// Stripe allows 50 keys and 500 characters per value, so long values are
// split across numbered keys (cart_0, cart_1, ...).
import { createHmac, timingSafeEqual } from "node:crypto";
import { MAX_LINES, productFor, type PricedLine } from "./catalog";

export const SOURCE = "shipatoms-pcb-art";
const CHUNK = 490;
const MAX_CHUNKS = 8;

export type Meta = Record<string, string>;

// On update, pass clear so stale trailing chunks are deleted ("" deletes).
export function putChunks(meta: Meta, key: string, value: string, clear = false) {
  const parts = value.match(new RegExp(".{1," + CHUNK + "}", "g")) ?? [];
  if (parts.length > MAX_CHUNKS) throw Error("Metadata value too long: " + key);
  for (let i = 0; i < MAX_CHUNKS; i++)
    if (i < parts.length) meta[key + "_" + i] = parts[i];
    else if (clear) meta[key + "_" + i] = "";
  return meta;
}
export function getChunks(meta: Meta | null | undefined, key: string) {
  let out = "";
  for (let i = 0; i < MAX_CHUNKS; i++) out += meta?.[key + "_" + i] ?? "";
  return out;
}

// Cart snapshot: sku~quantity~unitCents per line. Names and board lists come
// back from the catalog; the price is frozen at checkout.
export function encodeLines(lines: PricedLine[]) {
  return lines.map((l) => [l.sku, l.quantity, l.unitCents].join("~")).join(",");
}
export function decodeLines(raw: string): PricedLine[] {
  if (!raw) return [];
  return raw
    .split(",")
    .slice(0, MAX_LINES)
    .map((part) => {
      const [sku, q, u] = part.split("~");
      const quantity = Number(q);
      const unitCents = Number(u);
      const product = productFor(sku);
      const perUnit =
        product?.type === "design"
          ? [product.design.slug]
          : product?.type === "bundle"
            ? product.bundle.components
            : [];
      return {
        sku,
        name: product?.name ?? sku,
        quantity,
        unitCents,
        totalCents: unitCents * quantity,
        personalization: "",
        boards: Array.from({ length: quantity }, () => perUnit).flat(),
      };
    });
}

// Edition numbers, one per board in cart order. 0 means the cap was reached.
export const encodeEditions = (numbers: number[]) => numbers.join(",");
export const decodeEditions = (raw: string) =>
  raw ? raw.split(",").map(Number) : [];

// Unsubscribe tokens are signed session ids, so nothing needs storing.
function signingSecret(env = process.env) {
  const secret =
    env.CHECKOUT_SIGNING_SECRET || env.ADMIN_API_SECRET || env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw Error("No signing secret for recovery links");
  return secret;
}
export function recoveryToken(sessionId: string, env = process.env) {
  const mac = createHmac("sha256", signingSecret(env)).update("recovery:" + sessionId).digest("base64url");
  return sessionId + "." + mac.slice(0, 24);
}
export function sessionFromToken(token: string, env = process.env) {
  const at = token.lastIndexOf(".");
  if (at < 1) return undefined;
  const sessionId = token.slice(0, at);
  const a = Buffer.from(recoveryToken(sessionId, env));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b) ? sessionId : undefined;
}
