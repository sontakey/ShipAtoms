// Live end-to-end check of PCB art checkout with Stripe as the only store.
// Sandbox only: it creates sessions through the API, pays them with the
// 4242 test card on Stripe's hosted page, pulls the real Stripe events and
// forwards them to the local webhook signed with STRIPE_WEBHOOK_SECRET.
// No money moves and no email leaves shipatoms.com in test mode.
//
//   BASE=http://127.0.0.1:3000 SHOTS=dir node --env-file=.env.local scripts/checkout-e2e.mjs
//
// The server must run without CHECKOUT_STORE_PATH or Supabase settings.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import Stripe from "stripe";
import { pay } from "./stripe-test-pay.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const base = process.env.BASE || "http://127.0.0.1:3000";
const shots = process.env.SHOTS;
const key = process.env.STRIPE_SECRET_KEY || "";
const secret = process.env.STRIPE_WEBHOOK_SECRET || "";
if (!/^(sk|rk|rkcs)_test_/.test(key)) throw Error("Test keys only");
const stripe = new Stripe(key, { apiVersion: "2026-12-16.endive" });
const log = (step, detail = "") => console.log("PASS", step, detail);
const meta = async (id) => (await stripe.checkout.sessions.retrieve(id)).metadata;
const numbers = (m) => Object.keys(m).filter((k) => k.startsWith("editions_")).sort().map((k) => m[k]).join("");
const started = Math.floor(Date.now() / 1000) - 5;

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
async function realEvent(type, sessionId) {
  for (let i = 0; i < 40; i++) {
    const { data } = await stripe.events.list({ type, created: { gte: started }, limit: 100 });
    const event = data.find((e) => e.data.object.id === sessionId);
    if (event) return event;
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw Error("No " + type + " event for " + sessionId);
}
async function forward(event, signature) {
  const payload = JSON.stringify(event);
  const header = signature ?? stripe.webhooks.generateTestHeaderString({ payload, secret });
  const res = await fetch(base + "/api/checkout/webhook", {
    method: "POST",
    headers: { "stripe-signature": header, "content-type": "application/json" },
    body: payload,
  });
  return { status: res.status, body: await res.json() };
}

// 1. Sessions through our API, with branding and images.
const a = await createSession({
  items: [{ sku: "bundle:fire-goat-duo", quantity: 1 }, { sku: "design:koi-lotus-pendant", quantity: 1 }],
  gift: { enabled: true, note: "Happy Lunar New Year", hidePrices: true },
});
const named = await fetch(base + "/api/checkout/session", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ items: [{ sku: "design:koi-lotus-pendant", quantity: 1, name: "MEI" }] }),
});
assert.equal(named.status, 400);
const addon = await fetch(base + "/api/checkout/session", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ items: [{ sku: "design:sa-z01-rat", quantity: 1 }, { sku: "addon:stand", quantity: 1 }] }),
});
assert.equal(addon.status, 400);
const live = await stripe.checkout.sessions.retrieve(a.sessionId, { expand: ["line_items.data.price.product"] });
assert.equal(live.branding_settings.display_name, "ShipAtoms");
assert.equal(live.branding_settings.button_color, "#2d5a43");
assert.match(live.branding_settings.icon?.url ?? "", /^https:\/\/shipatoms\.com\/brand\/shipatoms-mark-512\.png$/);
assert.equal(live.branding_settings.logo, null);
assert.ok(live.line_items.data.every((l) => /^https:\/\/shipatoms\.com\/pcb-art\/checkout\/.+\.jpg$/.test(l.price.product.images[0])));
assert.doesNotMatch(JSON.stringify(live.line_items), /ENIG|FR-4/);
assert.match(live.metadata.order_id, /^SA-\d{6}-[0-9A-F]{6}$/);
assert.equal(live.metadata.cart_0, "bundle:fire-goat-duo~1~6800,design:koi-lotus-pendant~1~3400");
log("1 session", a.url.slice(0, 48) + "... branded, product images, order " + live.metadata.order_id + "; custom name and add-on refused");

// 2. Pay three sessions with the test card.
const b = await createSession({ items: [{ sku: "design:sa-z08-goat", quantity: 1 }] });
const c = await createSession({ items: [{ sku: "design:sa-z08-goat", quantity: 2 }] });
for (const s of [a, b, c]) {
  // A fresh browser per payment: reusing one across sessions can trigger
  // Stripe's bot check, which a script must not try to get past.
  const landed = await pay(s.url);
  assert.ok(landed.includes("/pcb-art/checkout/success?session_id=" + s.sessionId), landed);
}
// Branded page at both sizes, from a separate unpaid session.
if (shots) {
  const browser = await chromium.launch();
  const preview = await createSession({
    items: [{ sku: "bundle:fire-goat-duo", quantity: 1 }, { sku: "design:koi-lotus-pendant", quantity: 1 }],
  });
  for (const [name, viewport, scale] of [["desktop", { width: 1440, height: 900 }, 1], ["mobile", { width: 390, height: 844 }, 2]]) {
    const view = await browser.newPage({ viewport, deviceScaleFactor: scale });
    await view.goto(preview.url, { waitUntil: "load" });
    await view.waitForTimeout(3500);
    await view.screenshot({ path: shots + "/stripe-checkout-" + name + ".png" });
    await view.close();
  }
  await browser.close();
  await stripe.checkout.sessions.expire(preview.sessionId);
}
for (const s of [a, b, c]) assert.equal((await stripe.checkout.sessions.retrieve(s.sessionId)).payment_status, "paid");
log("2 payment", "3 sessions paid with the 4242 test card on Stripe's page");

// 3. Real completed events, forwarded signed.
const ea = await realEvent("checkout.session.completed", a.sessionId);
const ra = await forward(ea);
assert.equal(ra.status, 200, JSON.stringify(ra.body));
assert.equal(ra.body.paidNow, true);
assert.deepEqual(ra.body.emails, ["confirmation", "admin"]);
const ma = await meta(a.sessionId);
assert.equal(ma.status, "paid");
assert.equal(ma.mail, "confirmation,admin");
const na = numbers(ma).split(",").map(Number);
assert.equal(na.length, 3);
assert.ok(na.every((n) => n >= 1 && n <= 250));
const pi = await stripe.paymentIntents.retrieve(live.payment_intent ?? (await stripe.checkout.sessions.retrieve(a.sessionId)).payment_intent);
assert.equal(pi.metadata.order_id, ma.order_id);
log("3 webhook", ma.order_id + " paid; certificates " + na.join(", ") + " in session metadata and on the PaymentIntent");

// 4. Replay and forgery.
const replay = await forward(ea);
assert.equal(replay.status, 200);
assert.equal(replay.body.paidNow, false);
assert.deepEqual(replay.body.emails, []);
assert.equal(numbers(await meta(a.sessionId)), numbers(ma));
const forged = await forward(ea, "t=1,v1=" + "0".repeat(64));
assert.equal(forged.status, 400);
log("4 replay", "same event again: no new numbers, no emails; forged signature 400");

// 5. Two webhooks at once for the same design.
const [eb, ec] = await Promise.all([realEvent("checkout.session.completed", b.sessionId), realEvent("checkout.session.completed", c.sessionId)]);
const [rb, rc] = await Promise.all([forward(eb), forward(ec)]);
assert.equal(rb.status, 200);
assert.equal(rc.status, 200);
const nb = numbers(await meta(b.sessionId)).split(",").map(Number);
const nc = numbers(await meta(c.sessionId)).split(",").map(Number);
const goat = [...nb, ...nc];
assert.equal(new Set(goat).size, 3, "goat numbers collided: " + goat);
assert.equal(Math.max(...goat) - Math.min(...goat), 2);
log("5 concurrency", "two concurrent webhooks got Zodiac Fire Goat numbers " + nb + " and " + nc);

// 6. Consented cart, expired in Stripe.
const d = await createSession({
  items: [{ sku: "design:crescent-moon-pagoda", quantity: 1 }],
  recovery: { optIn: true, email: "buyer.e2e@example.com" },
});
const e = await createSession({ items: [{ sku: "design:sa-z01-rat", quantity: 1 }], recovery: { optIn: false } });
await stripe.checkout.sessions.expire(d.sessionId);
await stripe.checkout.sessions.expire(e.sessionId);
const rd = await forward(await realEvent("checkout.session.expired", d.sessionId));
assert.deepEqual(rd.body.emails, ["abandoned"]);
assert.ok((await meta(d.sessionId)).recovery_sent);
const rd2 = await forward(await realEvent("checkout.session.expired", d.sessionId));
assert.deepEqual(rd2.body.emails, []);
const re = await forward(await realEvent("checkout.session.expired", e.sessionId));
assert.deepEqual(re.body.emails, []);
log("6 recovery", "opted-in cart: one email, marked in metadata, replay sends none; no opt-in: none");

// 7. Order page from Stripe data alone.
const page = await (await fetch(base + "/pcb-art/checkout/success?session_id=" + a.sessionId)).text();
for (const text of [ma.order_id, "certificate #", "Pairs well with your order", "LAUNCH15", "100 Congress Ave", "Happy Lunar New Year", "made to order"])
  assert.ok(page.includes(text), "order page missing " + text);
log("7 order page", "renders " + ma.order_id + " with certificates, address, gift note and cross-sell");

// 8. Ship endpoint.
const ship = (auth) =>
  fetch(base + "/api/checkout/orders/" + ma.order_id + "/ship", {
    method: "POST",
    headers: { "content-type": "application/json", ...(auth ? { authorization: "Bearer " + process.env.ADMIN_API_SECRET } : {}) },
    body: JSON.stringify({ carrier: "USPS", tracking: "9400100000000000000000" }),
  });
assert.equal((await ship(false)).status, 401);
const s1 = await (await ship(true)).json();
assert.equal(s1.emailed, true);
const s2 = await (await ship(true)).json();
assert.equal(s2.emailed, false);
const ms = await meta(a.sessionId);
assert.equal(ms.status, "shipped");
assert.equal(ms.tracking, "9400100000000000000000");
assert.equal(ms.mail, "confirmation,admin,shipped");
log("8 ship", "401 without token; shipped once, tracking in Stripe metadata, repeat sends nothing");
console.log("Paid session for screenshots:", a.sessionId);
