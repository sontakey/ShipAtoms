// Checkout server logic shared by the API routes and tests.
import type Stripe from "stripe";
import {
  CartError,
  GIFT_NOTE_MAX,
  currency,
  customerLabel,
  designFor,
  priceCart,
  productFor,
  shippingCountries,
  shippingOptions,
} from "./catalog";
import { SOURCE, encodeLines, putChunks, recoveryToken } from "./metadata";
import { draftFor } from "./order";
import {
  abandonedEmail,
  adminEmail,
  confirmationEmail,
  sendEmail,
} from "./emails";
import {
  newOrderId,
  type CheckoutRecord,
  type CheckoutStore,
  type Gift,
  type Order,
} from "./store";

// Images and the logo must be public https URLs, so they always point at
// the production site even from a preview or localhost.
export const PUBLIC_ORIGIN = "https://shipatoms.com";
// Site tokens (app/tokens.css): --void #f8faf8, --green #116447. Stripe
// has no Switzer; Inter is the closest neo-grotesk it offers. "rounded"
// matches the site's 8 to 12 px controls. The icon is the voxel mark from
// the header logo (public/brand/shipatoms-mark.svg); Stripe prints the name
// beside it, so there is no wordmark logo.
export const branding = {
  display_name: "ShipAtoms",
  background_color: "#f8faf8",
  button_color: "#116447",
  border_style: "rounded" as const,
  font_family: "inter" as const,
  icon: { type: "url" as const, url: PUBLIC_ORIGIN + "/brand/shipatoms-mark-512.png" },
};
export function lineImage(sku: string) {
  const product = productFor(sku);
  const slug =
    product?.type === "design"
      ? product.design.slug
      : product?.type === "bundle"
        ? product.bundle.components[0]
        : undefined;
  const design = slug ? designFor(slug) : undefined;
  return design ? PUBLIC_ORIGIN + design.photo : undefined;
}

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
  return { gift, recovery: { optIn, email, token: "" } };
}

export async function createCheckoutSession(
  body: SessionRequest,
  origin: string,
  stripe: Stripe,
  store: CheckoutStore,
) {
  const cart = priceCart(body.items);
  const { gift, recovery } = parseExtras(body);
  const orderId = newOrderId();
  const options = shippingOptions(cart.subtotalCents);
  // The whole order lives in metadata so Stripe can serve as the store.
  const metadata = putChunks(
    {
      source: SOURCE,
      order_id: orderId,
      gift: gift.enabled ? "yes" : "no",
      hide_prices: gift.hidePrices ? "yes" : "no",
      recovery_opt_in: recovery.optIn ? "yes" : "no",
      ...(gift.note ? { gift_note: gift.note } : {}),
      ...(recovery.email ? { recovery_email: recovery.email } : {}),
    },
    "cart",
    encodeLines(cart.lines),
  );
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: cart.lines.map((line) => {
      const image = lineImage(line.sku);
      return {
        quantity: line.quantity,
        price_data: {
          currency,
          unit_amount: line.unitCents,
          product_data: {
            name: line.name,
            description: customerLabel + " with a numbered edition certificate",
            ...(image ? { images: [image] } : {}),
            metadata: { sku: line.sku },
          },
        },
      };
    }),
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
    // Card covers Apple Pay and Google Pay; Link is Stripe's saved checkout.
    // This keeps Klarna, Affirm, Cash App and Amazon Pay off this page only.
    allowed_payment_method_types: ["card", "link"],
    branding_settings: branding,
    ...(recovery.email ? { customer_email: recovery.email } : {}),
    success_url: origin + "/pcb-art/checkout/success?session_id={CHECKOUT_SESSION_ID}",
    cancel_url: origin + "/pcb-art/marketplace?checkout=cancelled",
    metadata,
    payment_intent_data: {
      description: "ShipAtoms PCB Art " + orderId,
      metadata: { source: SOURCE, order_id: orderId },
    },
  });
  if (!session.url) throw Error("Stripe returned no checkout URL");
  const record: CheckoutRecord = {
    sessionId: session.id,
    orderId,
    createdAt: new Date().toISOString(),
    lines: cart.lines,
    subtotalCents: cart.subtotalCents,
    gift,
    recovery: { ...recovery, token: recoveryToken(session.id) },
    status: "open",
    url: session.url,
  };
  await store.saveCheckout(record);
  return { url: session.url, sessionId: session.id, record };
}

type Session = Stripe.Checkout.Session;
export { draftFor };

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
      if (session.metadata?.source !== SOURCE)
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
      const signed = { ...record, recovery: { ...recovery, token: recovery.token || recoveryToken(session.id) } };
      await sendEmail(abandonedEmail(signed, origin), store, { sessionId: session.id });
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
