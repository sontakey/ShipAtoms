// Checkout server logic shared by the API routes and tests.
import type Stripe from "stripe";
import {
  CartError,
  GIFT_NOTE_MAX,
  INTL_SHIPPING_CENTS,
  currency,
  priceCart,
  shippingCountries,
  shippingOptions,
} from "./catalog";
import {
  abandonedEmail,
  adminEmail,
  confirmationEmail,
  sendEmail,
} from "./emails";
import {
  newToken,
  type Address,
  type CheckoutRecord,
  type CheckoutStore,
  type Gift,
  type Order,
  type OrderDraft,
} from "./store";

const emailPattern = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export type SessionRequest = {
  items: unknown;
  gift?: { enabled?: unknown; note?: unknown; hidePrices?: unknown };
  recovery?: { optIn?: unknown; email?: unknown };
};

export function parseExtras(body: SessionRequest) {
  const enabled = body.gift?.enabled === true;
  const note =
    enabled && typeof body.gift?.note === "string"
      ? body.gift.note.replace(/[\x00-\x08\x0b-\x1f\x7f]/g, "").trim()
      : "";
  if (note.length > GIFT_NOTE_MAX)
    throw new CartError("Keep the gift note under " + GIFT_NOTE_MAX + " characters.");
  const gift: Gift = { enabled, note, hidePrices: enabled && body.gift?.hidePrices !== false };
  // Recovery email only with an explicit opt-in and a valid address.
  const optIn = body.recovery?.optIn === true;
  const email =
    optIn && typeof body.recovery?.email === "string" ? body.recovery.email.trim() : "";
  if (optIn && !emailPattern.test(email))
    throw new CartError("Enter a valid email for the cart reminder, or untick the box.");
  return { gift, recovery: { optIn, email, token: newToken() } };
}

export async function createCheckoutSession(
  body: SessionRequest,
  origin: string,
  stripe: Stripe,
  store: CheckoutStore,
) {
  const cart = priceCart(body.items);
  const { gift, recovery } = parseExtras(body);
  const options = shippingOptions(cart.subtotalCents);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: cart.lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency,
        unit_amount: line.unitCents,
        product_data: {
          name: line.name,
          description: "Bare ENIG gold PCB art, 1.6 mm FR-4",
          metadata: { sku: line.sku },
        },
      },
    })),
    shipping_address_collection: { allowed_countries: [...shippingCountries] },
    shipping_options: options.map((o) => ({
      shipping_rate_data: {
        type: "fixed_amount",
        display_name: o.id === "international" ? o.label : o.label + " (US addresses)",
        fixed_amount: { amount: o.cents, currency },
        metadata: { choice: o.id },
        delivery_estimate: {
          minimum: { unit: "business_day", value: o.id === "international" ? 10 : 8 },
          maximum: { unit: "business_day", value: o.id === "international" ? 20 : 15 },
        },
      },
    })),
    allow_promotion_codes: true,
    ...(recovery.email ? { customer_email: recovery.email } : {}),
    success_url: origin + "/pcb-art/checkout/success?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: origin + "/pcb-art/marketplace?checkout=cancelled",
    metadata: {
      source: "shipatoms-pcb-art",
      gift: gift.enabled ? "yes" : "no",
      gift_note: gift.note,
      hide_prices: gift.hidePrices ? "yes" : "no",
      recovery_opt_in: recovery.optIn ? "yes" : "no",
    },
    payment_intent_data: {
      description: "ShipAtoms PCB Art",
      metadata: { source: "shipatoms-pcb-art" },
    },
  });
  if (!session.url) throw Error("Stripe returned no checkout URL");
  const record: CheckoutRecord = {
    sessionId: session.id,
    createdAt: new Date().toISOString(),
    lines: cart.lines,
    subtotalCents: cart.subtotalCents,
    gift,
    recovery,
    status: "open",
    url: session.url,
  };
  await store.saveCheckout(record);
  return { url: session.url, sessionId: session.id, record };
}

type Session = Stripe.Checkout.Session;

function shippingFrom(session: Session): Address | null {
  const s = session as Session & {
    shipping_details?: { name?: string; address?: Stripe.Address };
    collected_information?: { shipping_details?: { name?: string; address?: Stripe.Address } };
  };
  const details = s.collected_information?.shipping_details ?? s.shipping_details;
  const a = details?.address;
  if (!a) return null;
  return {
    name: details?.name ?? session.customer_details?.name ?? "",
    line1: a.line1 ?? "",
    line2: a.line2 ?? undefined,
    city: a.city ?? "",
    state: a.state ?? undefined,
    postal_code: a.postal_code ?? "",
    country: a.country ?? "",
  };
}

export function draftFor(session: Session, record: CheckoutRecord, paid: boolean, coupon = ""): OrderDraft {
  const shipping = shippingFrom(session);
  const amountShipping = session.total_details?.amount_shipping ?? session.shipping_cost?.amount_total ?? 0;
  const international = amountShipping === INTL_SHIPPING_CENTS;
  const flags: string[] = [];
  if (shipping && !international && shipping.country !== "US")
    flags.push("US shipping rate chosen for a " + shipping.country + " address");
  if (shipping && international && shipping.country === "US")
    flags.push("International rate paid for a US address, refund the difference");
  if (record.lines.some((l) => l.personalization))
    flags.push("Personalized plates need a DRC-checked export before fab");
  return {
    sessionId: session.id,
    paid,
    email: session.customer_details?.email ?? record.recovery.email ?? "",
    customerName: session.customer_details?.name ?? shipping?.name ?? "",
    shipping,
    shippingChoice: international
      ? "International"
      : amountShipping === 0
        ? "Free US shipping"
        : "US standard",
    amountSubtotal: session.amount_subtotal ?? record.subtotalCents,
    amountShipping,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    amountTotal: session.amount_total ?? record.subtotalCents,
    currency: session.currency ?? currency,
    coupon,
    gift: record.gift,
    items: record.lines.map((line) => ({ ...line, editions: [] })),
    flags,
  };
}

async function couponFor(stripe: Stripe | undefined, session: Session) {
  if (!stripe || !session.total_details?.amount_discount) return "";
  try {
    const full = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["total_details.breakdown.discounts.discount.promotion_code"],
    });
    const discount = full.total_details?.breakdown?.discounts?.[0]?.discount as
      | (Stripe.Discount & { promotion_code?: Stripe.PromotionCode | string | null })
      | undefined;
    const code = discount?.promotion_code;
    return typeof code === "object" && code ? code.code : "";
  } catch {
    return "";
  }
}

async function sendOrderEmails(order: Order, store: CheckoutStore, origin: string) {
  const sent: string[] = [];
  if (!order.emailsSent.includes("confirmation") && order.email) {
    await sendEmail(confirmationEmail(order, origin), store, { orderId: order.id });
    sent.push("confirmation");
  }
  if (!order.emailsSent.includes("admin")) {
    await sendEmail(adminEmail(order, origin), store, { orderId: order.id });
    sent.push("admin");
  }
  if (sent.length) await store.updateOrder(order.id, { emailsSent: sent });
  return sent;
}

export type WebhookResult = {
  duplicate?: boolean;
  ignored?: string;
  orderId?: string;
  created?: boolean;
  paidNow?: boolean;
  emails?: string[];
};

// Idempotent on event.id (recorded after success, so a crash retries) and on
// the Stripe session (one order per session, editions claimed once).
export async function handleEvent(
  event: Stripe.Event,
  store: CheckoutStore,
  origin: string,
  stripe?: Stripe,
): Promise<WebhookResult> {
  if (await store.hasEvent(event.id)) return { duplicate: true };
  const result = await dispatch(event, store, origin, stripe);
  const session = event.data.object as { id?: string };
  await store.recordEvent(event.id, event.type, session.id);
  return result;
}

async function dispatch(
  event: Stripe.Event,
  store: CheckoutStore,
  origin: string,
  stripe?: Stripe,
): Promise<WebhookResult> {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object;
      if (session.metadata?.source !== "shipatoms-pcb-art")
        return { ignored: "not a PCB art session" };
      const record = await store.getCheckout(session.id);
      if (!record) return { ignored: "unknown session" };
      const paid = session.payment_status !== "unpaid";
      const coupon = await couponFor(stripe, session);
      const { order, created, paidNow } = await store.completeOrder(
        draftFor(session, record, paid, coupon),
      );
      await store.updateCheckout(session.id, { status: "completed" });
      const emails = order.status === "paid" || order.status === "shipped"
        ? await sendOrderEmails(order, store, origin)
        : [];
      return { orderId: order.id, created, paidNow, emails };
    }
    case "checkout.session.async_payment_failed": {
      const order = await store.failOrder(event.data.object.id);
      return { orderId: order?.id };
    }
    case "checkout.session.expired": {
      const session = event.data.object;
      const record = await store.getCheckout(session.id);
      if (!record) return { ignored: "unknown session" };
      await store.updateCheckout(session.id, { status: "expired" });
      const { recovery } = record;
      if (!recovery.optIn || !recovery.email || recovery.unsubscribed || recovery.sentAt)
        return { emails: [] };
      await sendEmail(abandonedEmail(record, origin), store, { sessionId: session.id });
      await store.updateCheckout(session.id, {
        status: "expired",
        recovery: { ...recovery, sentAt: new Date().toISOString() },
      });
      return { emails: ["abandoned"] };
    }
    default:
      return { ignored: event.type };
  }
}

export function requestOrigin(req: Request) {
  const configured = process.env.CHECKOUT_ORIGIN;
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return "https://shipatoms.com";
  return new URL(req.url).origin;
}
