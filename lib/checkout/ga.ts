// GA4 ecommerce helpers for the cart and the order page.
import { track } from "../analytics";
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
export function trackPurchase(p: PurchasePayload, storage?: Storage) {
  if (!firstPurchase(p.transaction_id, storage)) return false;
  track("purchase", p);
  return true;
}
