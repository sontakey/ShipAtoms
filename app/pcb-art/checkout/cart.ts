"use client";
// Cart state for PCB art direct checkout. Lines and gift settings persist in
// localStorage. Prices shown here come from the shared catalog; the server
// prices the cart again before Stripe sees it.
import { useSyncExternalStore } from "react";
import {
  MAX_QUANTITY,
  decodeCart,
  priceCart,
  productFor,
} from "@/lib/checkout/catalog";
import { gaItem, gaValue, trackEcommerce as track } from "@/lib/checkout/ga";

export type Line = { sku: string; quantity: number; name?: string };
export type CartState = {
  lines: Line[];
  open: boolean;
  gift: { enabled: boolean; note: string; hidePrices: boolean };
  recovery: { optIn: boolean; email: string };
  busy: boolean;
  error: string;
  // Back from Stripe with ?checkout=cancelled: reopen the cart with a note.
  cancelled: boolean;
};
const KEY = "sa_cart_v1";
const initial: CartState = {
  lines: [],
  open: false,
  gift: { enabled: false, note: "", hidePrices: true },
  recovery: { optIn: false, email: "" },
  busy: false,
  error: "",
  cancelled: false,
};
let state = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && Array.isArray(saved.lines))
      state = {
        ...state,
        lines: saved.lines.filter(
          (l: Line) => productFor(l.sku) && Number.isInteger(l.quantity),
        ),
        gift: { ...state.gift, ...saved.gift },
      };
  } catch {
    /* storage blocked or malformed */
  }
  try {
    const url = new URL(location.href);
    if (url.searchParams.get("checkout") === "cancelled") {
      state = { ...state, open: state.lines.length > 0, cancelled: true };
      url.searchParams.delete("checkout");
      history.replaceState(history.state, "", url);
    }
  } catch {
    /* no URL */
  }
  // A recovery link carries the cart. It replaces the saved cart once.
  try {
    const url = new URL(location.href);
    const raw = url.searchParams.get("cart");
    if (raw) {
      const lines = decodeCart(raw);
      if (lines.length) state = { ...state, lines, open: true };
      url.searchParams.delete("cart");
      history.replaceState(history.state, "", url);
      save();
    }
  } catch {
    /* malformed link */
  }
  // Back from Stripe via bfcache: let the button work again.
  window.addEventListener("pageshow", () => {
    if (state.busy) set({ busy: false }, false);
  });
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    emit();
  });
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ lines: state.lines, gift: state.gift }));
  } catch {
    /* storage blocked */
  }
}
function emit() {
  listeners.forEach((l) => l());
}
function set(patch: Partial<CartState>, persist = true) {
  state = { ...state, ...patch };
  if (persist) save();
  emit();
}
export function useCart() {
  return useSyncExternalStore(
    (listener) => {
      load();
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => (load(), state),
    () => initial,
  );
}
export const cartCount = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.quantity, 0);
export function subtotal(s: CartState) {
  return s.lines.reduce(
    (sum, l) => sum + (productFor(l.sku)?.cents ?? 0) * l.quantity,
    0,
  );
}

export const cart = {
  open() {
    set({ open: true, error: "" }, false);
  },
  close() {
    set({ open: false, cancelled: false }, false);
  },
  add(sku: string, quantity = 1, name = "") {
    const clean = name.trim().toUpperCase();
    const lines = [...state.lines];
    const at = lines.findIndex((l) => l.sku === sku && (l.name ?? "") === clean);
    if (at >= 0)
      lines[at] = {
        ...lines[at],
        quantity: Math.min(MAX_QUANTITY, lines[at].quantity + quantity),
      };
    else lines.push({ sku, quantity, ...(clean ? { name: clean } : {}) });
    const items = [gaItem(sku, quantity)];
    track("add_to_cart", { currency: "USD", value: gaValue(items), items });
    set({ lines, open: true, error: "" });
  },
  setQuantity(index: number, quantity: number) {
    const line = state.lines[index];
    if (!line) return;
    const next = Math.max(0, Math.min(MAX_QUANTITY, quantity));
    if (next < line.quantity) {
      const items = [gaItem(line.sku, line.quantity - next)];
      track("remove_from_cart", { currency: "USD", value: gaValue(items), items });
    } else if (next > line.quantity) {
      const items = [gaItem(line.sku, next - line.quantity)];
      track("add_to_cart", { currency: "USD", value: gaValue(items), items });
    }
    const lines = state.lines
      .map((l, i) => (i === index ? { ...l, quantity: next } : l))
      .filter((l) => l.quantity > 0);
    set({ lines, error: "" });
  },
  gift(patch: Partial<CartState["gift"]>) {
    set({ gift: { ...state.gift, ...patch } });
  },
  recovery(patch: Partial<CartState["recovery"]>) {
    set({ recovery: { ...state.recovery, ...patch } }, false);
  },
  clear() {
    set({ lines: [], gift: initial.gift, recovery: initial.recovery });
  },
  async checkout() {
    if (state.busy) return;
    try {
      priceCart(state.lines);
    } catch (error) {
      set({ error: (error as Error).message }, false);
      return;
    }
    set({ busy: true, error: "" }, false);
    const items = state.lines.map((l) => gaItem(l.sku, l.quantity));
    try {
      const response = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: state.lines,
          gift: state.gift,
          recovery: state.recovery,
        }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok || !result.url) throw Error(result.message || "Checkout failed");
      track("begin_checkout", { currency: "USD", value: gaValue(items), items });
      location.assign(result.url);
    } catch (error) {
      set(
        {
          busy: false,
          error:
            (error as Error).message ||
            "Checkout is unavailable. Try again in a minute.",
        },
        false,
      );
    }
  },
};
