// Order storage. Uses Supabase (PostgREST + RPC) when SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY are set, otherwise a JSON file for local work
// and tests. Every write converges: orders are unique per Stripe session,
// edition numbers are claimed once per order, events are recorded once.
import { randomBytes, randomUUID } from "node:crypto";
import {
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
  openSync,
  closeSync,
  unlinkSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { EDITION_SIZE, type PricedLine } from "./catalog";

export type Gift = { enabled: boolean; note: string; hidePrices: boolean };
export type Recovery = {
  optIn: boolean;
  email: string;
  token: string;
  sentAt?: string;
  unsubscribed?: boolean;
};
export type CheckoutRecord = {
  sessionId: string;
  orderId: string;
  createdAt: string;
  lines: PricedLine[];
  subtotalCents: number;
  gift: Gift;
  recovery: Recovery;
  status: "open" | "completed" | "expired";
  url?: string;
};
export type Edition = { slug: string; number: number };
export type OrderItem = PricedLine & { editions: Edition[] };
export type Address = {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postal_code: string;
  country: string;
};
export type Order = {
  id: string;
  sessionId: string;
  livemode: boolean;
  createdAt: string;
  status: "awaiting_payment" | "paid" | "payment_failed" | "shipped";
  email: string;
  customerName: string;
  shipping: Address | null;
  shippingChoice: string;
  amountSubtotal: number;
  amountShipping: number;
  amountDiscount: number;
  amountTotal: number;
  currency: string;
  coupon: string;
  gift: Gift;
  items: OrderItem[];
  editionsClaimed: boolean;
  flags: string[];
  shipment?: { carrier: string; tracking: string; shippedAt: string };
  emailsSent: string[];
};
export type OrderDraft = Omit<
  Order,
  "id" | "createdAt" | "editionsClaimed" | "emailsSent" | "status"
> & { paid: boolean; orderId: string };
export type OutboxEntry = {
  id: string;
  at: string;
  template: string;
  to: string[];
  subject: string;
  delivered: "resend" | "outbox";
  orderId?: string;
  sessionId?: string;
};

export interface CheckoutStore {
  kind: "file" | "supabase" | "stripe";
  saveCheckout(record: CheckoutRecord): Promise<void>;
  getCheckout(sessionId: string): Promise<CheckoutRecord | undefined>;
  updateCheckout(
    sessionId: string,
    patch: Partial<CheckoutRecord>,
  ): Promise<CheckoutRecord | undefined>;
  // True the first time an event id is seen.
  hasEvent(eventId: string): Promise<boolean>;
  recordEvent(eventId: string, type: string, sessionId?: string): Promise<boolean>;
  // Create the order for a session if missing. When paid, mark it paid and
  // claim edition numbers exactly once. Returns created/paidNow flags.
  completeOrder(
    draft: OrderDraft,
  ): Promise<{ order: Order; created: boolean; paidNow: boolean }>;
  failOrder(sessionId: string): Promise<Order | undefined>;
  getOrder(id: string): Promise<Order | undefined>;
  getOrderBySession(sessionId: string): Promise<Order | undefined>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order | undefined>;
  claimEditions(slug: string, count: number): Promise<number[]>;
  unsubscribe(token: string): Promise<boolean>;
  logEmail(entry: OutboxEntry): Promise<void>;
  outbox(): Promise<OutboxEntry[]>;
}

export const newOrderId = () =>
  "SA-" +
  new Date().toISOString().slice(2, 10).replace(/-/g, "") +
  "-" +
  randomBytes(3).toString("hex").toUpperCase();
export const newToken = () => randomBytes(18).toString("base64url");

// ---------- File store ----------

type FileData = {
  checkouts: Record<string, CheckoutRecord>;
  orders: Record<string, Order>;
  sessions: Record<string, string>;
  counters: Record<string, number>;
  events: Record<string, { type: string; at: string; sessionId?: string }>;
  outbox: OutboxEntry[];
};
const empty = (): FileData => ({
  checkouts: {},
  orders: {},
  sessions: {},
  counters: {},
  events: {},
  outbox: [],
});

export function defaultStorePath(env = process.env) {
  if (env.CHECKOUT_STORE_PATH) return env.CHECKOUT_STORE_PATH;
  return env.VERCEL
    ? "/tmp/shipatoms-checkout-store.json"
    : join(process.cwd(), ".data", "checkout-store.json");
}

const queues = new Map<string, Promise<unknown>>();
function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export class FileStore implements CheckoutStore {
  kind = "file" as const;
  constructor(readonly path = defaultStorePath()) {
    mkdirSync(dirname(path), { recursive: true });
  }
  private read(): FileData {
    try {
      return { ...empty(), ...JSON.parse(readFileSync(this.path, "utf8")) };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return empty();
      throw error;
    }
  }
  private write(data: FileData) {
    const tmp = this.path + "." + process.pid + "." + randomUUID() + ".tmp";
    writeFileSync(tmp, JSON.stringify(data, null, 1));
    renameSync(tmp, this.path);
  }
  // Serialize within the process, and across processes with a lockfile.
  // A lock older than 10 seconds is stale: its holder died mid-write, and
  // the data file is still whole because writes go through rename.
  private async locked<T>(fn: (data: FileData) => T | Promise<T>): Promise<T> {
    const prior = queues.get(this.path) ?? Promise.resolve();
    const run = prior.then(async () => {
      const lock = this.path + ".lock";
      for (let i = 0; ; i++) {
        try {
          closeSync(openSync(lock, "wx"));
          break;
        } catch {
          try {
            if (Date.now() - statSync(lock).mtimeMs > 10000) unlinkSync(lock);
          } catch {
            /* lock vanished between checks */
          }
          if (i > 400) throw Error("Checkout store is busy");
          await sleep(25);
        }
      }
      try {
        const data = this.read();
        const result = await fn(data);
        this.write(data);
        return result;
      } finally {
        try {
          unlinkSync(lock);
        } catch {
          /* already gone */
        }
      }
    });
    queues.set(
      this.path,
      run.catch(() => undefined),
    );
    return run;
  }
  async saveCheckout(record: CheckoutRecord) {
    await this.locked((d) => {
      d.checkouts[record.sessionId] = record;
    });
  }
  async getCheckout(sessionId: string) {
    return this.read().checkouts[sessionId];
  }
  async updateCheckout(sessionId: string, patch: Partial<CheckoutRecord>) {
    return this.locked((d) => {
      const current = d.checkouts[sessionId];
      if (!current) return undefined;
      return (d.checkouts[sessionId] = { ...current, ...patch });
    });
  }
  async hasEvent(eventId: string) {
    return !!this.read().events[eventId];
  }
  async recordEvent(eventId: string, type: string, sessionId?: string) {
    return this.locked((d) => {
      if (d.events[eventId]) return false;
      d.events[eventId] = { type, at: new Date().toISOString(), sessionId };
      return true;
    });
  }
  // Numbers past the cap come back as 0 so the order is flagged, not lost.
  private claim(d: FileData, slug: string, count: number) {
    const start = d.counters[slug] ?? 0;
    const numbers = Array.from({ length: count }, (_, i) =>
      start + i + 1 <= EDITION_SIZE ? start + i + 1 : 0,
    );
    d.counters[slug] = Math.min(EDITION_SIZE, start + count);
    return numbers;
  }
  async claimEditions(slug: string, count: number) {
    return this.locked((d) => this.claim(d, slug, count));
  }
  async completeOrder(draft: OrderDraft) {
    return this.locked((d) => {
      const { paid, orderId, ...fields } = draft;
      let id = d.sessions[draft.sessionId];
      let created = false;
      if (!id) {
        id = orderId || newOrderId();
        created = true;
        d.sessions[draft.sessionId] = id;
        d.orders[id] = {
          ...fields,
          id,
          createdAt: new Date().toISOString(),
          status: "awaiting_payment",
          editionsClaimed: false,
          emailsSent: [],
          items: fields.items.map((item) => ({ ...item, editions: [] })),
        };
      }
      const order = d.orders[id];
      let paidNow = false;
      if (paid && !order.editionsClaimed) {
        for (const item of order.items)
          item.editions = bySlug(item.boards).flatMap(([slug, n]) =>
            this.claim(d, slug, n).map((number) => ({ slug, number })),
          );
        order.editionsClaimed = true;
        if (order.status !== "shipped") order.status = "paid";
        paidNow = true;
      }
      return { order: structuredClone(order), created, paidNow };
    });
  }
  async failOrder(sessionId: string) {
    return this.locked((d) => {
      const id = d.sessions[sessionId];
      if (!id) return undefined;
      const order = d.orders[id];
      if (order.status === "awaiting_payment") order.status = "payment_failed";
      return structuredClone(order);
    });
  }
  async getOrder(id: string) {
    return this.read().orders[id];
  }
  async getOrderBySession(sessionId: string) {
    const d = this.read();
    const id = d.sessions[sessionId];
    return id ? d.orders[id] : undefined;
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    return this.locked((d) => {
      if (!d.orders[id]) return undefined;
      const next = { ...d.orders[id], ...patch };
      if (patch.emailsSent)
        next.emailsSent = [
          ...new Set([...d.orders[id].emailsSent, ...patch.emailsSent]),
        ];
      return (d.orders[id] = next);
    });
  }
  async unsubscribe(token: string) {
    return this.locked((d) => {
      let found = false;
      for (const c of Object.values(d.checkouts))
        if (c.recovery.token === token) {
          c.recovery = { ...c.recovery, unsubscribed: true, optIn: false };
          found = true;
        }
      return found;
    });
  }
  async logEmail(entry: OutboxEntry) {
    await this.locked((d) => {
      d.outbox.push(entry);
      if (d.outbox.length > 500) d.outbox.splice(0, d.outbox.length - 500);
    });
  }
  async outbox() {
    return this.read().outbox;
  }
}

// Group a board list into [slug, count] pairs in first-seen order.
export function bySlug(boards: string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const slug of boards) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  return [...counts];
}

// ---------- Supabase store ----------

// Row shapes follow supabase/migrations/202701020001_pcb_art_orders.sql.
export class SupabaseStore implements CheckoutStore {
  kind = "supabase" as const;
  constructor(
    readonly url: string,
    readonly key: string,
  ) {}
  private async rest(path: string, init: RequestInit & { prefer?: string } = {}) {
    const response = await fetch(this.url.replace(/\/$/, "") + "/rest/v1/" + path, {
      ...init,
      headers: {
        apikey: this.key,
        Authorization: "Bearer " + this.key,
        "Content-Type": "application/json",
        ...(init.prefer ? { Prefer: init.prefer } : {}),
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok)
      throw Error("Supabase " + response.status + ": " + (await response.text()));
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  private rpc(name: string, args: object) {
    return this.rest("rpc/" + name, { method: "POST", body: JSON.stringify(args) });
  }
  async saveCheckout(r: CheckoutRecord) {
    await this.rest("pcb_art_abandoned_checkouts?on_conflict=stripe_session_id", {
      method: "POST",
      prefer: "resolution=merge-duplicates",
      body: JSON.stringify(checkoutRow(r)),
    });
  }
  async getCheckout(sessionId: string) {
    const rows = await this.rest(
      "pcb_art_abandoned_checkouts?stripe_session_id=eq." + encodeURIComponent(sessionId),
    );
    return rows?.[0] ? checkoutFromRow(rows[0]) : undefined;
  }
  async updateCheckout(sessionId: string, patch: Partial<CheckoutRecord>) {
    const current = await this.getCheckout(sessionId);
    if (!current) return undefined;
    const next = { ...current, ...patch };
    await this.rest(
      "pcb_art_abandoned_checkouts?stripe_session_id=eq." + encodeURIComponent(sessionId),
      { method: "PATCH", body: JSON.stringify(checkoutRow(next)) },
    );
    return next;
  }
  async hasEvent(eventId: string) {
    const rows = await this.rest(
      "pcb_art_webhook_events?select=event_id&event_id=eq." + encodeURIComponent(eventId),
    );
    return rows.length > 0;
  }
  async recordEvent(eventId: string, type: string, sessionId?: string) {
    const rows = await this.rest("pcb_art_webhook_events?on_conflict=event_id", {
      method: "POST",
      prefer: "resolution=ignore-duplicates,return=representation",
      body: JSON.stringify({ event_id: eventId, type, stripe_session_id: sessionId }),
    });
    return rows.length > 0;
  }
  async claimEditions(slug: string, count: number) {
    return (await this.rpc("claim_edition_numbers", {
      p_design_slug: slug,
      p_count: count,
    })) as number[];
  }
  async completeOrder(draft: OrderDraft) {
    const result = await this.rpc("pcb_art_complete_order", {
      p_order: { ...draft, id: draft.orderId || newOrderId() },
    });
    return {
      order: result.order as Order,
      created: !!result.created,
      paidNow: !!result.paid_now,
    };
  }
  async failOrder(sessionId: string) {
    await this.rest(
      "pcb_art_orders?stripe_session_id=eq." +
        encodeURIComponent(sessionId) +
        "&status=eq.awaiting_payment",
      { method: "PATCH", body: JSON.stringify({ status: "payment_failed" }) },
    );
    return this.getOrderBySession(sessionId);
  }
  private async orderWhere(filter: string) {
    const rows = await this.rest("pcb_art_orders?select=details,items:pcb_art_order_items(item,position)&items.order=position&" + filter);
    if (!rows?.[0]) return undefined;
    const row = rows[0];
    return { ...row.details, items: row.items.map((i: { item: OrderItem }) => i.item) } as Order;
  }
  getOrder(id: string) {
    return this.orderWhere("id=eq." + encodeURIComponent(id));
  }
  getOrderBySession(sessionId: string) {
    return this.orderWhere("stripe_session_id=eq." + encodeURIComponent(sessionId));
  }
  async updateOrder(id: string, patch: Partial<Order>) {
    const current = await this.getOrder(id);
    if (!current) return undefined;
    const next = {
      ...current,
      ...patch,
      emailsSent: [...new Set([...current.emailsSent, ...(patch.emailsSent ?? [])])],
    };
    const { items: _items, ...order } = next;
    await this.rest("pcb_art_orders?id=eq." + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify({ status: next.status, details: order }),
    });
    return next;
  }
  async unsubscribe(token: string) {
    const rows = await this.rest(
      "pcb_art_abandoned_checkouts?recovery_token=eq." + encodeURIComponent(token),
      {
        method: "PATCH",
        prefer: "return=representation",
        body: JSON.stringify({ opt_in: false, unsubscribed: true }),
      },
    );
    return rows.length > 0;
  }
  async logEmail(entry: OutboxEntry) {
    await this.rest("pcb_art_email_log", { method: "POST", body: JSON.stringify({ entry }) });
  }
  async outbox() {
    const rows = await this.rest("pcb_art_email_log?select=entry&order=id.desc&limit=100");
    return rows.map((r: { entry: OutboxEntry }) => r.entry);
  }
}
const checkoutRow = (r: CheckoutRecord) => ({
  stripe_session_id: r.sessionId,
  status: r.status,
  email: r.recovery.email || null,
  opt_in: r.recovery.optIn,
  unsubscribed: !!r.recovery.unsubscribed,
  recovery_token: r.recovery.token,
  recovery_sent_at: r.recovery.sentAt ?? null,
  record: r,
});
const checkoutFromRow = (row: {
  record: CheckoutRecord;
  opt_in: boolean;
  unsubscribed: boolean;
  recovery_sent_at: string | null;
  status: CheckoutRecord["status"];
}): CheckoutRecord => ({
  ...row.record,
  status: row.status,
  recovery: {
    ...row.record.recovery,
    optIn: row.opt_in,
    unsubscribed: row.unsubscribed,
    sentAt: row.recovery_sent_at ?? undefined,
  },
});

// Stripe is the default store: it needs no database and costs nothing
// extra. Supabase is used when configured. CHECKOUT_STORE=file (or
// CHECKOUT_STORE_PATH) picks the JSON file, for local work and tests.
let instance: CheckoutStore | undefined;
export async function checkoutStore(env = process.env): Promise<CheckoutStore> {
  if (instance) return instance;
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) instance = new SupabaseStore(url, key);
  else if (env.CHECKOUT_STORE === "file" || env.CHECKOUT_STORE_PATH) instance = new FileStore();
  else {
    const [{ StripeStore }, { stripeClient }] = await Promise.all([
      import("./stripe-store"),
      import("./stripe"),
    ]);
    instance = new StripeStore(stripeClient(env));
  }
  return instance;
}
export function resetStoreForTests(store?: CheckoutStore) {
  instance = store;
}
