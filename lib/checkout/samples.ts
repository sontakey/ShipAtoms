// Sample order and cart for email previews and tests. No real customer data.
import { priceCart } from "./catalog";
import type { CheckoutRecord, Order } from "./store";

export function sampleOrder(): Order {
  const cart = priceCart([
    { sku: "bundle:fire-goat-duo", quantity: 1 },
    { sku: "design:koi-lotus-pendant", quantity: 1 },
  ]);
  const number = { "fire-goat-ornament": 1, "fire-goat-card": 1, "koi-lotus-pendant": 7 } as Record<string, number>;
  return {
    id: "SA-270102-PREV01",
    sessionId: "cs_test_preview",
    livemode: false,
    createdAt: "2027-01-02T12:00:00.000Z",
    status: "paid",
    email: "hello@shipatoms.com",
    customerName: "Alex Rivera",
    shipping: {
      name: "Alex Rivera",
      line1: "100 Congress Ave",
      city: "Austin",
      state: "TX",
      postal_code: "78701",
      country: "US",
    },
    shippingChoice: "Free US shipping",
    amountSubtotal: cart.subtotalCents,
    amountShipping: 0,
    amountDiscount: 0,
    amountTotal: cart.subtotalCents,
    currency: "usd",
    coupon: "",
    gift: { enabled: true, note: "Happy Lunar New Year. Hang this one by the door.", hidePrices: true },
    items: cart.lines.map((line) => ({
      ...line,
      editions: line.boards.map((slug) => ({ slug, number: number[slug] ?? 1 })),
    })),
    editionsClaimed: true,
    flags: [],
    shipment: { carrier: "USPS", tracking: "9400 1000 0000 0000 0000 00", shippedAt: "2027-01-12T15:00:00.000Z" },
    emailsSent: [],
  };
}

export function sampleCheckout(): CheckoutRecord {
  const cart = priceCart([
    { sku: "design:fire-goat-ornament", quantity: 1 },
    { sku: "design:crescent-moon-pagoda", quantity: 1 },
  ]);
  return {
    sessionId: "cs_test_preview_cart",
    orderId: "SA-270102-PREV02",
    createdAt: "2027-01-02T12:00:00.000Z",
    lines: cart.lines,
    subtotalCents: cart.subtotalCents,
    gift: { enabled: false, note: "", hidePrices: false },
    recovery: { optIn: true, email: "hello@shipatoms.com", token: "cs_test_preview_cart.preview" },
    status: "expired",
  };
}
