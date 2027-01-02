// GA4 ecommerce helpers for the cart and the order page.
import { track, type EventName } from "../analytics";
import { productFor } from "./catalog";

export type GaItem = {
  item_id: string;
  item_name: string;
  item_category: string;
  price: number;
  quantity: number;
};
export function gaItem(sku: string, quantity = 1, name?: string): GaItem {
  const product = productFor(sku);
  return {
    item_id: sku,
    item_name: name ?? product?.name ?? sku,
    item_category: product?.type ?? "unknown",
    price: (product?.cents ?? 0) / 100,
    quantity,
  };
}
export const gaValue = (items: GaItem[]) =>
  Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;

// Checkout events only count on the production site. Localhost, previews and
// test orders never reach GA4.
export const productionHosts = ["shipatoms.com", "www.shipatoms.com"];
export function ecommerceAllowed(host = typeof location === "undefined" ? "" : location.hostname) {
  return productionHosts.includes(host);
}
export function trackEcommerce<N extends EventName>(
  name: N,
  fields: Parameters<typeof track<N>>[1],
  host?: string,
) {
  if (!ecommerceAllowed(host)) return false;
  track(name, fields);
  return true;
}

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;
const KEY = "sa_purchase_sent";

// True the first time a transaction id is seen in this browser session.
// A reload of the order page never sends a second purchase.
export function firstPurchase(transactionId: string, storage?: Storage) {
  try {
    const store = storage ?? sessionStorage;
    const seen: string[] = JSON.parse(store.getItem(KEY) || "[]");
    if (seen.includes(transactionId)) return false;
    store.setItem(KEY, JSON.stringify([...seen, transactionId].slice(-20)));
    return true;
  } catch {
    // Storage blocked: send once per page load rather than never.
    return true;
  }
}

export type PurchasePayload = {
  transaction_id: string;
  value: number;
  currency: "USD";
  shipping: number;
  coupon: string;
  items: GaItem[];
};
// A Stripe test-mode order (livemode false) is never a purchase.
export function trackPurchase(
  p: PurchasePayload,
  livemode: boolean,
  storage?: Storage,
  host?: string,
) {
  if (!livemode || !ecommerceAllowed(host)) return false;
  if (!firstPurchase(p.transaction_id, storage)) return false;
  track("purchase", p);
  return true;
}
