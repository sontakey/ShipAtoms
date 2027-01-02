// Live end-to-end check of PCB art checkout against a running server and the
// Stripe TEST sandbox. It creates real Checkout Sessions, expires one in
// Stripe, and sends webhook events signed with STRIPE_WEBHOOK_SECRET.
// No payment is made and no email leaves shipatoms.com in test mode.
//
//   BASE=http://127.0.0.1:3000 STORE=/tmp/store.json node --env-file=.env.local scripts/checkout-e2e.mjs
//
// STORE must be the server's CHECKOUT_STORE_PATH so the script can read orders.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import Stripe from "stripe";

const base = process.env.BASE || "http://127.0.0.1:3000";
const storePath = process.env.STORE;
const key = process.env.STRIPE_SECRET_KEY || "";
const secret = process.env.STRIPE_WEBHOOK_SECRET || "";
if (/_live_/.test(key)) throw Error("Refusing to run against a live Stripe key");
if (!key || !secret || !storePath) throw Error("Set STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET and STORE");
const stripe = new Stripe(key, { apiVersion: "2026-12-16.endive" });
const store = () => JSON.parse(readFileSync(storePath, "utf8"));
const log = (step, detail) => console.log("PASS", step, detail ?? "");

async function createSession(body) {
  const res = await fetch(base + "/api/checkout/session", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  assert.equal(res.status, 200, JSON.stringify(json));
  return json;
}
async function sendEvent(type, object, id = "evt_e2e_" + crypto.randomUUID().replace(/-/g, "")) {
  const payload = JSON.stringify({
    id,
    object: "event",
    api_version: "2026-12-16.endive",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    type,
    data: { object },
  });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  const res = await fetch(base + "/api/checkout/webhook", {
    method: "POST",
    headers: { "stripe-signature": header, "content-type": "application/json" },
    body: payload,
  });
  return { status: res.status, body: await res.json(), id, payload };
}

// 1. Real Checkout Session.
const paid = await createSession({
  items: [
    { sku: "bundle:fire-goat-duo", quantity: 1 },
    { sku: "design:koi-lotus-pendant", quantity: 1, name: "MEI" },
    { sku: "addon:stand", quantity: 1 },
  ],
  gift: { enabled: true, note: "Happy Lunar New Year", hidePrices: true },
  recovery: { optIn: false },
});
assert.match(paid.url, /^https:\/\/checkout\.stripe\.com\/[a-z]\/pay\/cs_test_/);
const live = await stripe.checkout.sessions.retrieve(paid.sessionId, { expand: ["line_items"] });
assert.equal(live.allow_promotion_codes, true);
assert.equal(live.amount_subtotal, 6800 + 3400 + 600);
assert.deepEqual(live.line_items.data.map((l) => l.amount_total), [6800, 3400, 600]);
log("1 session", paid.url.slice(0, 60) + "... subtotal $" + live.amount_subtotal / 100 + ", promo codes on");

// A client cannot set its own price.
const cheat = await fetch(base + "/api/checkout/session", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ items: [{ sku: "design:texas-capitol-first-frost", quantity: 1 }] }),
});
assert.equal(cheat.status, 400);
log("1b gate", "landmark board refused: " + (await cheat.json()).message);

// 2. Signed completed event, then replays.
const completed = {
  ...live,
  line_items: undefined,
  status: "complete",
  payment_status: "paid",
  customer_details: { email: "buyer.e2e@example.com", name: "E2E Buyer", address: null },
  collected_information: {
    shipping_details: {
      name: "E2E Buyer",
      address: { line1: "100 Congress Ave", line2: null, city: "Austin", state: "TX", postal_code: "78701", country: "US" },
    },
  },
  amount_total: 10800,
  total_details: { amount_discount: 0, amount_shipping: 0, amount_tax: 0 },
};
const bad = await sendEvent("checkout.session.completed", completed);
assert.equal(bad.status, 200);
assert.equal(bad.body.created, true);
assert.deepEqual(bad.body.emails, ["confirmation", "admin"]);
let data = store();
const orderId = data.sessions[paid.sessionId];
const order = data.orders[orderId];
const editions = order.items.flatMap((i) => i.editions.map((e) => e.slug + " #" + String(e.number).padStart(3, "0")));
assert.deepEqual(editions, ["fire-goat-ornament #001", "fire-goat-card #001", "koi-lotus-pendant #001"]);
log("2 webhook", orderId + " stored, editions " + editions.join(", "));

const replay = await fetch(base + "/api/checkout/webhook", {
  method: "POST",
  headers: { "stripe-signature": stripe.webhooks.generateTestHeaderString({ payload: bad.payload, secret }) },
  body: bad.payload,
});
assert.equal(replay.status, 200);
assert.equal((await replay.json()).duplicate, true);
const again = await sendEvent("checkout.session.completed", completed);
assert.equal(again.status, 200);
assert.equal(again.body.created, false);
assert.equal(again.body.paidNow, false);
data = store();
assert.equal(Object.values(data.orders).filter((o) => o.sessionId === paid.sessionId).length, 1);
assert.equal(data.counters["fire-goat-ornament"], 1);
log("2b replay", "same event id: duplicate 200; new event id: no new order, counters unchanged");

const forged = await fetch(base + "/api/checkout/webhook", {
  method: "POST",
  headers: { "stripe-signature": "t=1,v1=" + "0".repeat(64) },
  body: bad.payload,
});
assert.equal(forged.status, 400);
log("2c signature", "forged signature rejected with 400");

// 3. Consented cart, expired in Stripe, then the signed expired event.
const consented = await createSession({
  items: [{ sku: "design:crescent-moon-pagoda", quantity: 1 }],
  recovery: { optIn: true, email: "buyer.e2e@example.com" },
});
const expired = await stripe.checkout.sessions.expire(consented.sessionId);
assert.equal(expired.status, "expired");
const recovery = await sendEvent("checkout.session.expired", expired);
assert.equal(recovery.status, 200);
assert.deepEqual(recovery.body.emails, ["abandoned"]);
const mail = store().outbox.filter((e) => e.sessionId === consented.sessionId);
assert.equal(mail.length, 1);
assert.deepEqual(mail[0].to, ["hello@shipatoms.com"]);
const repeat = await sendEvent("checkout.session.expired", expired);
assert.deepEqual(repeat.body.emails, []);
log("3 recovery", "Stripe expired the session; one email to " + mail[0].to + " (buyer address redirected in test mode)");

const silent = await createSession({ items: [{ sku: "design:sa-z01-rat", quantity: 1 }], recovery: { optIn: false } });
const silentExpired = await stripe.checkout.sessions.expire(silent.sessionId);
assert.deepEqual((await sendEvent("checkout.session.expired", silentExpired)).body.emails, []);
log("3b consent", "no opt-in, no email");

// 4. Order page.
const page = await fetch(base + "/pcb-art/checkout/success?session_id=" + paid.sessionId);
const html = await page.text();
assert.equal(page.status, 200);
for (const text of [orderId, "#001 / 250", "Pairs well with your order", "LAUNCH15", "100 Congress Ave", "Happy Lunar New Year", "5 to 10 business days"])
  assert.ok(html.includes(text), "order page missing " + text);
log("4 order page", "shows " + orderId + ", #001 / 250, address, gift note, cross-sell and LAUNCH15");

// 5. Ship endpoint.
const unauthorized = await fetch(base + "/api/checkout/orders/" + orderId + "/ship", { method: "POST", body: "{}" });
assert.equal(unauthorized.status, 401);
const ship = await fetch(base + "/api/checkout/orders/" + orderId + "/ship", {
  method: "POST",
  headers: { authorization: "Bearer " + process.env.ADMIN_API_SECRET, "content-type": "application/json" },
  body: JSON.stringify({ carrier: "USPS", tracking: "9400100000000000000000" }),
});
const shipped = await ship.json();
assert.equal(ship.status, 200);
assert.equal(shipped.emailed, true);
assert.equal(shipped.order.status, "shipped");
log("5 ship", "401 without token; shipped email sent once with token");

const sent = store().outbox.map((e) => e.template + " -> " + e.to.join(","));
console.log("Outbox:", sent.join(" | "));
console.log("E2E paid session:", paid.sessionId);
