// Turn a Stripe Checkout Session into order fields. Shared by every store.
import type Stripe from "stripe";
import { INTL_SHIPPING_CENTS, currency } from "./catalog";
import type { Address, CheckoutRecord, OrderDraft } from "./store";

type Session = Stripe.Checkout.Session;

export function shippingFrom(session: Session): Address | null {
  const s = session as Session & {
    shipping_details?: { name?: string; address?: Stripe.Address };
    collected_information?: {
      shipping_details?: { name?: string; address?: Stripe.Address };
    } | null;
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

export function draftFor(
  session: Session,
  record: CheckoutRecord,
  paid: boolean,
  coupon = "",
): OrderDraft {
  const shipping = shippingFrom(session);
  const amountShipping =
    session.total_details?.amount_shipping ?? session.shipping_cost?.amount_total ?? 0;
  const international = amountShipping === INTL_SHIPPING_CENTS;
  const flags: string[] = [];
  if (shipping && !international && shipping.country !== "US")
    flags.push("US shipping rate chosen for a " + shipping.country + " address");
  if (shipping && international && shipping.country === "US")
    flags.push("International rate paid for a US address, refund the difference");
  return {
    orderId: record.orderId,
    sessionId: session.id,
    livemode: !!session.livemode,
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
