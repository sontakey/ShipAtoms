// Stripe as the order store. Each Checkout Session carries its order in
// metadata: the cart snapshot and gift settings from creation, then status,
// edition numbers, shipment and email markers written back by the server.
// Order fields are mirrored to the PaymentIntent so the dashboard shows them.
//
// Edition numbers. Every paid ShipAtoms session is listed in creation order
// (created, then id). Sessions that already carry numbers keep them. The
// rest are numbered in that order after the highest number already used for
// each design. Two webhooks that see the same paid sessions compute the same
// numbers. After writing, the server lists again and, if another session
// that sorts earlier now holds one of our numbers, it recomputes (3 tries).
// Limit: a collision is still possible if two sessions finish within the
// same moment and Stripe's list has not caught up; the admin email flags it.
import type Stripe from "stripe";
import { EDITION_SIZE, designFor } from "./catalog";
import {
  SOURCE,
  decodeEditions,
  decodeLines,
  encodeEditions,
  getChunks,
  putChunks,
  sessionFromToken,
  type Meta,
} from "./metadata";
import { draftFor } from "./order";
import type {
  CheckoutRecord,
  CheckoutStore,
  Order,
  OrderDraft,
  OutboxEntry,
} from "./store";

type Session = Stripe.Checkout.Session;
const paid = (s: Session) => s.payment_status === "paid" || s.payment_status === "no_payment_required";
const ours = (s: Session) => s.metadata?.source === SOURCE;
const order = (a: Session, b: Session) => a.created - b.created || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

export function recordFromSession(s: Session): CheckoutRecord {
  const m = s.metadata ?? {};
  const lines = decodeLines(getChunks(m, "cart"));
  return {
    sessionId: s.id,
    orderId: m.order_id ?? "",
    createdAt: new Date(s.created * 1000).toISOString(),
    lines,
    subtotalCents: lines.reduce((sum, l) => sum + l.totalCents, 0),
    gift: { enabled: m.gift === "yes", note: m.gift_note ?? "", hidePrices: m.hide_prices === "yes" },
    recovery: {
      optIn: m.recovery_opt_in === "yes" && m.recovery_unsub !== "yes",
      email: m.recovery_email ?? "",
      token: "",
      sentAt: m.recovery_sent || undefined,
      unsubscribed: m.recovery_unsub === "yes",
    },
    status: s.status === "complete" ? "completed" : s.status === "expired" ? "expired" : "open",
  };
}

// Pure: number every board in the paid sessions. Exported for tests.
export function assignEditions(sessions: Session[]) {
  const sorted = sessions.filter((s) => ours(s) && paid(s)).sort(order);
  const high = new Map<string, number>();
  const result = new Map<string, number[]>();
  const boardsOf = (s: Session) => decodeLines(getChunks(s.metadata, "cart")).flatMap((l) => l.boards);
  for (const s of sorted) {
    const frozen = decodeEditions(getChunks(s.metadata, "editions"));
    if (!frozen.length) continue;
    boardsOf(s).forEach((slug, i) => high.set(slug, Math.max(high.get(slug) ?? 0, frozen[i] ?? 0)));
    result.set(s.id, frozen);
  }
  for (const s of sorted) {
    if (result.has(s.id)) continue;
    result.set(
      s.id,
      boardsOf(s).map((slug) => {
        const next = (high.get(slug) ?? 0) + 1;
        if (next > EDITION_SIZE) return 0;
        high.set(slug, next);
        return next;
      }),
    );
  }
  return result;
}

export class StripeStore implements CheckoutStore {
  kind = "stripe" as const;
  private sent: OutboxEntry[] = [];
  constructor(readonly stripe: Stripe) {}

  async memberOrders(email: string) {
    if (!email) return [];
    const orders = [];
    for await (const session of this.stripe.checkout.sessions.list({status: "complete", limit: 100})) {
      if (!ours(session) || !paid(session) || (session.customer_details?.email ?? session.customer_email)?.trim().toLowerCase() !== email) continue;
      const {id, status, shipment, createdAt} = this.orderFrom(session);
      orders.push({id, status, shipment, createdAt});
    }
    return orders;
  }
  private async paidSessions() {
    const out: Session[] = [];
    for await (const s of this.stripe.checkout.sessions.list({ status: "complete", limit: 100 }))
      if (ours(s) && paid(s)) out.push(s);
    return out;
  }
  private async write(s: Session, meta: Meta) {
    const updated = await this.stripe.checkout.sessions.update(s.id, { metadata: meta });
    const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
    if (pi) {
      const mirror: Meta = {};
      for (const k of ["order_id", "status", "carrier", "tracking"]) if (meta[k] != null) mirror[k] = meta[k];
      for (const k of Object.keys(meta)) if (k.startsWith("editions_")) mirror[k] = meta[k];
      if (Object.keys(mirror).length)
        await this.stripe.paymentIntents.update(pi, { metadata: mirror }).catch(() => undefined);
    }
    return updated;
  }
  private orderFrom(s: Session): Order {
    const m = s.metadata ?? {};
    const record = recordFromSession(s);
    const draft = draftFor(s, record, paid(s), m.coupon ?? "");
    const numbers = decodeEditions(getChunks(m, "editions"));
    let at = 0;
    const items = draft.items.map((item) => ({
      ...item,
      editions: item.boards.map((slug) => ({ slug, number: numbers[at++] ?? 0 })).filter(() => numbers.length > 0),
    }));
    const flags = [...draft.flags];
    const capped = items.flatMap((i) => i.editions).filter((e) => e.number === 0);
    for (const e of capped)
      flags.push("Edition cap of " + EDITION_SIZE + " reached for " + (designFor(e.slug)?.name ?? e.slug) + ": refund this board");
    if (m.flags) flags.push(m.flags);
    const status = (m.status as Order["status"]) || (paid(s) ? "paid" : "awaiting_payment");
    return {
      id: record.orderId,
      sessionId: s.id,
      livemode: s.livemode,
      createdAt: record.createdAt,
      status,
      email: draft.email,
      customerName: draft.customerName,
      shipping: draft.shipping,
      shippingChoice: draft.shippingChoice,
      amountSubtotal: draft.amountSubtotal,
      amountShipping: draft.amountShipping,
      amountDiscount: draft.amountDiscount,
      amountTotal: draft.amountTotal,
      currency: draft.currency,
      coupon: draft.coupon,
      gift: draft.gift,
      items,
      editionsClaimed: numbers.length > 0,
      flags,
      shipment: m.tracking
        ? { carrier: m.carrier ?? "", tracking: m.tracking, shippedAt: m.shipped_at ?? "" }
        : undefined,
      emailsSent: (m.mail ?? "").split(",").filter(Boolean),
    };
  }

  async saveCheckout() {
    // The session was created with its metadata; nothing else to save.
  }
  async getCheckout(sessionId: string) {
    const s = await this.stripe.checkout.sessions.retrieve(sessionId).catch(() => undefined);
    return s && ours(s) ? recordFromSession(s) : undefined;
  }
  async updateCheckout(sessionId: string, patch: Partial<CheckoutRecord>) {
    const meta: Meta = {};
    if (patch.recovery?.sentAt) meta.recovery_sent = patch.recovery.sentAt;
    if (patch.recovery?.unsubscribed) meta.recovery_unsub = "yes";
    if (Object.keys(meta).length)
      await this.stripe.checkout.sessions.update(sessionId, { metadata: meta });
    return this.getCheckout(sessionId);
  }
  // Events are not stored. Every handler checks the session's own state
  // before acting, and emails carry an idempotency key.
  async hasEvent() {
    return false;
  }
  async recordEvent() {
    return true;
  }
  async claimEditions(): Promise<number[]> {
    throw Error("StripeStore numbers editions from paid sessions");
  }
  async completeOrder(draft: OrderDraft) {
    let s = await this.stripe.checkout.sessions.retrieve(draft.sessionId);
    const m = s.metadata ?? {};
    const created = !m.status;
    let paidNow = false;
    if (paid(s) && !getChunks(m, "editions")) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const all = await this.paidSessions();
        if (!all.some((x) => x.id === s.id)) all.push(s);
        const mine = assignEditions(all).get(s.id) ?? [];
        s = await this.write(s, {
          ...putChunks({}, "editions", encodeEditions(mine), true),
          status: m.status === "shipped" ? "shipped" : "paid",
          order_id: m.order_id,
          ...(draft.coupon ? { coupon: draft.coupon } : {}),
        });
        if (!(await this.collides(s))) break;
        if (attempt === 2) {
          s = await this.write(s, { flags: "Edition numbers may collide with another order, check by hand" });
          break;
        }
        // Clear our numbers and recompute with the other session frozen.
        s = await this.write(s, putChunks({}, "editions", "", true));
      }
      paidNow = !!getChunks(s.metadata, "editions");
    } else if (!paid(s) && !m.status) {
      s = await this.write(s, { status: "awaiting_payment", order_id: m.order_id });
    }
    return { order: this.orderFrom(s), created, paidNow };
  }
  // True if an earlier-sorting session now holds one of this session's numbers.
  private async collides(s: Session) {
    const mine = decodeEditions(getChunks(s.metadata, "editions"));
    const boards = decodeLines(getChunks(s.metadata, "cart")).flatMap((l) => l.boards);
    const taken = new Set(boards.map((slug, i) => slug + "#" + mine[i]).filter((k) => !k.endsWith("#0")));
    for (const other of await this.paidSessions()) {
      if (other.id === s.id || order(other, s) > 0) continue;
      const nums = decodeEditions(getChunks(other.metadata, "editions"));
      const ob = decodeLines(getChunks(other.metadata, "cart")).flatMap((l) => l.boards);
      if (ob.some((slug, i) => taken.has(slug + "#" + nums[i]))) return true;
    }
    return false;
  }
  async failOrder(sessionId: string) {
    let s = await this.stripe.checkout.sessions.retrieve(sessionId);
    if (!paid(s)) s = await this.write(s, { status: "payment_failed", order_id: s.metadata?.order_id ?? "" });
    return this.orderFrom(s);
  }
  private async findByOrder(id: string) {
    for await (const s of this.stripe.checkout.sessions.list({ status: "complete", limit: 100 }))
      if (ours(s) && s.metadata?.order_id === id) return s;
  }
  async getOrder(id: string) {
    const s = await this.findByOrder(id);
    return s ? this.orderFrom(s) : undefined;
  }
  async getOrderBySession(sessionId: string) {
    const s = await this.stripe.checkout.sessions.retrieve(sessionId).catch(() => undefined);
    if (!s || !ours(s) || s.status !== "complete") return undefined;
    return this.orderFrom(s);
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    const s = await this.findByOrder(id);
    if (!s) return undefined;
    const current = this.orderFrom(s);
    const meta: Meta = {};
    if (patch.status) meta.status = patch.status;
    if (patch.shipment) {
      meta.carrier = patch.shipment.carrier;
      meta.tracking = patch.shipment.tracking;
      meta.shipped_at = patch.shipment.shippedAt;
    }
    if (patch.emailsSent)
      meta.mail = [...new Set([...current.emailsSent, ...patch.emailsSent])].join(",");
    return this.orderFrom(await this.write(s, { ...meta, order_id: current.id }));
  }
  async unsubscribe(token: string) {
    const sessionId = sessionFromToken(token);
    if (!sessionId) return false;
    await this.stripe.checkout.sessions.update(sessionId, { metadata: { recovery_unsub: "yes" } });
    return true;
  }
  async logEmail(entry: OutboxEntry) {
    this.sent.push(entry);
    if (this.sent.length > 100) this.sent.shift();
    console.info("checkout email", entry.template, entry.delivered, entry.orderId ?? entry.sessionId);
  }
  async outbox() {
    return this.sent;
  }
}
