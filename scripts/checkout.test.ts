import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Stripe from "stripe";
import audit from "../data/pcb-art-gerber-audit.json";
import {
  CartError,
  FREE_SHIPPING_CENTS,
  addons,
  bundleSavings,
  bundleSellable,
  bundleValue,
  bundles,
  decodeCart,
  designFor,
  designs,
  encodeCart,
  freeShippingProgress,
  priceCart,
  retail,
  sellableDesigns,
  shippingOptions,
} from "../lib/checkout/catalog";
import { serverCheckoutEnabled, stripeKeyProblem, testMode } from "../lib/checkout/flags";
import { safeRecipients, confirmationEmail, adminEmail, abandonedEmail, shippedEmail } from "../lib/checkout/emails";
import { firstPurchase } from "../lib/checkout/ga";
import { createCheckoutSession, handleEvent } from "../lib/checkout/server";
import { FileStore, resetStoreForTests } from "../lib/checkout/store";
import { sampleCheckout, sampleOrder } from "../lib/checkout/samples";
import { priceGuide } from "../lib/pcb-art-studio/fabricators";
import { board, starterPresets } from "../lib/pcb-art-studio/design";
import { listed, originalZip, releases } from "../lib/pcb-art-studio/originals";

const WEBHOOK_SECRET = "whsec_test_checkout_suite";
const stripe = new Stripe("sk_test_offline_checkout_suite", { apiVersion: "2026-12-16.endive" });
const tempStore = () => new FileStore(join(mkdtempSync(join(tmpdir(), "sa-checkout-")), "store.json"));

// A Stripe stand-in that records the session parameters.
let sessionCounter = 0;
function fakeStripe() {
  const calls: Stripe.Checkout.SessionCreateParams[] = [];
  const client = {
    checkout: {
      sessions: {
        create: async (params: Stripe.Checkout.SessionCreateParams) => {
          calls.push(params);
          const id = "cs_test_suite" + String(++sessionCounter).padStart(12, "0");
          return { id, url: "https://checkout.stripe.com/c/pay/" + id };
        },
      },
    },
  } as unknown as Stripe;
  return { client, calls };
}

function sessionEvent(
  type: string,
  sessionId: string,
  extra: Record<string, unknown> = {},
  id = "evt_" + Math.random().toString(36).slice(2),
): Stripe.Event {
  return {
    id,
    object: "event",
    type,
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        metadata: { source: "shipatoms-pcb-art" },
        payment_status: "paid",
        amount_subtotal: 6800,
        amount_total: 6800,
        currency: "usd",
        customer_details: { email: "buyer@example.com", name: "Test Buyer" },
        collected_information: {
          shipping_details: {
            name: "Test Buyer",
            address: { line1: "1 Main St", city: "Austin", state: "TX", postal_code: "78701", country: "US" },
          },
        },
        total_details: { amount_shipping: 0, amount_discount: 0, amount_tax: 0 },
        ...extra,
      },
    },
  } as unknown as Stripe.Event;
}

async function openSession(store: FileStore, items: unknown, extras = {}) {
  const { client } = fakeStripe();
  return createCheckoutSession({ items, ...extras }, "http://localhost:3000", client, store);
}

test("retail prices match the approved price list and keep healthy margins", () => {
  assert.equal(retail.card.cents, 2900);
  assert.equal(retail.shaped.cents, 3400);
  assert.equal(retail.ornament.cents, 4900);
  assert.equal(designFor("sa-z08-goat")!.cents, 2900);
  assert.equal(designFor("fire-goat-card")!.cents, 2900);
  for (const slug of ["crescent-moon-pagoda", "koi-lotus-pendant", "hill-country-ridges", "texas-bluebonnet-badge", "ginkgo-leaf-veins"])
    assert.equal(designFor(slug)!.cents, 3400, slug);
  assert.equal(designFor("fire-goat-ornament")!.cents, 4900);
  // Fab cost per board is the 5-board ENIG estimate divided by 5.
  for (const d of sellableDesigns) {
    const unit = d.fabFiveCents / 5;
    const margin = (d.cents - unit) / d.cents;
    assert.ok(margin > 0.75, d.slug + " margin " + margin.toFixed(2));
  }
  assert.equal(designFor("fire-goat-ornament")!.fabFiveCents, 3300);
  assert.equal(designFor("fire-goat-card")!.fabFiveCents, 1755);
});

test("bundles save what the price list promises", () => {
  const by = Object.fromEntries(bundles.map((b) => [b.id, b]));
  assert.deepEqual(
    [bundleValue(by["zodiac-set"]), by["zodiac-set"].cents, bundleSavings(by["zodiac-set"])],
    [34800, 24900, 9900],
  );
  assert.equal(by["zodiac-set"].components.length, 12);
  assert.deepEqual([bundleValue(by["fire-goat-duo"]), bundleSavings(by["fire-goat-duo"])], [7800, 1000]);
  assert.deepEqual([bundleValue(by["shaped-trio"]), bundleSavings(by["shaped-trio"])], [10200, 1300]);
  assert.ok(bundles.every(bundleSellable));
  assert.deepEqual(addons.map((a) => a.cents), [600, 500, 400]);
});

test("free US shipping starts at $75", () => {
  assert.deepEqual(
    shippingOptions(FREE_SHIPPING_CENTS - 1).map((o) => [o.id, o.cents]),
    [["us_standard", 695], ["international", 1695]],
  );
  assert.deepEqual(
    shippingOptions(FREE_SHIPPING_CENTS).map((o) => [o.id, o.cents]),
    [["free_us", 0], ["international", 1695]],
  );
  assert.deepEqual(freeShippingProgress(2900), { remaining: 4600, percent: 39, free: false });
  assert.equal(freeShippingProgress(7500).free, true);
  assert.equal(freeShippingProgress(20000).percent, 100);
});

test("only boards that passed the Gerber audit can enter checkout", () => {
  const boards = (audit as { boards: Record<string, { sellable: boolean; sha256: string }> }).boards;
  for (const slug of ["texas-capitol-first-frost", "mount-fuji-torii-reflection", "lake-travis-night-skyline"]) {
    assert.equal(boards[slug].sellable, false, slug);
    assert.throws(() => priceCart([{ sku: "design:" + slug, quantity: 1 }]), CartError);
  }
  // Studio-only starters have no checked archive and no retail SKU.
  for (const slug of ["afterglow", "luna", "helios", "undercurrent", "nocturne"]) {
    assert.equal(designFor(slug), undefined);
    assert.throws(() => priceCart([{ sku: "design:" + slug, quantity: 1 }]), /Unknown item/);
  }
  assert.equal(sellableDesigns.length, 19);
  assert.equal(designs.length, 19);
  // The audit describes the ZIP actually served.
  for (const d of sellableDesigns) {
    const bytes = readFileSync("public" + originalZip(d.item));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), boards[d.slug].sha256, d.slug);
  }
  assert.equal(listed.length, 27);
  assert.equal(releases.length, 7);
});

test("the server prices carts from the catalog and ignores client prices", () => {
  const cart = priceCart([
    { sku: "design:sa-z08-goat", quantity: 2, price: 1, cents: 1, unitCents: 1 },
    { sku: "bundle:fire-goat-duo", quantity: 1 },
    { sku: "addon:sleeve", quantity: 1 },
  ]);
  assert.equal(cart.subtotalCents, 2 * 2900 + 6800 + 500);
  assert.deepEqual(cart.lines[1].boards, ["fire-goat-ornament", "fire-goat-card"]);
  assert.deepEqual(cart.lines[0].boards, ["sa-z08-goat", "sa-z08-goat"]);
  assert.throws(() => priceCart([]), /empty/);
  assert.throws(() => priceCart([{ sku: "addon:stand", quantity: 1 }]), /Add a board/);
  assert.throws(() => priceCart([{ sku: "design:sa-z08-goat", quantity: 11 }]), /1 to 10/);
  assert.throws(() => priceCart([{ sku: "design:sa-z08-goat", quantity: 1.5 }]), /1 to 10/);
  assert.throws(() => priceCart([{ sku: "design:nope", quantity: 1 }]), /Unknown/);
});

test("personalized variants are validated against the slot limit", () => {
  const ok = priceCart([{ sku: "design:koi-lotus-pendant", quantity: 1, name: "mei li" }]);
  assert.equal(ok.lines[0].personalization, "MEI LI");
  assert.throws(() => priceCart([{ sku: "design:koi-lotus-pendant", quantity: 1, name: "TOO LONG" }]), /up to 6/);
  assert.throws(() => priceCart([{ sku: "design:sa-z08-goat", quantity: 1, name: "<script>" }]), CartError);
  assert.throws(() => priceCart([{ sku: "bundle:shaped-trio", quantity: 1, name: "ANN" }]), /Only single/);
});

test("recovery links round-trip the cart", () => {
  const cart = priceCart([
    { sku: "design:koi-lotus-pendant", quantity: 2, name: "MEI" },
    { sku: "bundle:shaped-trio", quantity: 1 },
  ]);
  assert.deepEqual(decodeCart(encodeCart(cart.lines)), [
    { sku: "design:koi-lotus-pendant", quantity: 2, name: "MEI" },
    { sku: "bundle:shaped-trio", quantity: 1 },
  ]);
  assert.deepEqual(decodeCart("design:fake~1,design:sa-z01-rat~99"), []);
});

test("checkout sessions use dynamic payment methods, promo codes and server prices", async () => {
  const store = tempStore();
  const { client, calls } = fakeStripe();
  const result = await createCheckoutSession(
    {
      items: [{ sku: "bundle:zodiac-set", quantity: 1 }],
      gift: { enabled: true, note: "For you", hidePrices: true },
      recovery: { optIn: true, email: "buyer@example.com" },
    },
    "http://localhost:3000",
    client,
    store,
  );
  const params = calls[0];
  assert.equal("payment_method_types" in params, false);
  assert.equal(params.allow_promotion_codes, true);
  assert.equal(params.mode, "payment");
  assert.deepEqual(params.shipping_address_collection?.allowed_countries, ["US", "CA", "GB", "AU", "DE", "FR", "JP", "SG", "NL", "SE"]);
  assert.deepEqual(params.shipping_options?.map((o) => o.shipping_rate_data?.fixed_amount?.amount), [0, 1695]);
  assert.equal(params.line_items?.[0].price_data?.unit_amount, 24900);
  assert.equal(params.metadata?.gift_note, "For you");
  assert.match(params.success_url!, /\/pcb-art\/checkout\/success\?session_id=\{CHECKOUT_SESSION_ID\}$/);
  const record = await store.getCheckout(result.sessionId);
  assert.equal(record?.recovery.optIn, true);
  assert.equal(record?.gift.note, "For you");
  await assert.rejects(
    createCheckoutSession({ items: [{ sku: "design:sa-z01-rat", quantity: 1 }], gift: { enabled: true, note: "x".repeat(201) } }, "", client, store),
    /gift note/,
  );
  await assert.rejects(
    createCheckoutSession({ items: [{ sku: "design:sa-z01-rat", quantity: 1 }], recovery: { optIn: true, email: "nope" } }, "", client, store),
    /valid email/,
  );
});

test("flags keep checkout off by default and refuse live keys", () => {
  assert.equal(serverCheckoutEnabled({}), false);
  assert.equal(serverCheckoutEnabled({ CHECKOUT_ENABLED: "true" }), true);
  assert.equal(serverCheckoutEnabled({ NEXT_PUBLIC_CHECKOUT_ENABLED: "true" }), true);
  assert.equal(serverCheckoutEnabled({ CHECKOUT_ENABLED: "1" }), false);
  assert.match(stripeKeyProblem({ STRIPE_SECRET_KEY: "sk_live_abc" }), /Live Stripe keys/);
  assert.match(stripeKeyProblem({ STRIPE_SECRET_KEY: "rk_live_abc" }), /Live Stripe keys/);
  assert.equal(stripeKeyProblem({ STRIPE_SECRET_KEY: "sk_live_abc", ALLOW_LIVE_CHECKOUT: "true" }), "");
  assert.equal(stripeKeyProblem({ STRIPE_SECRET_KEY: "sk_test_abc" }), "");
  assert.match(stripeKeyProblem({}), /not configured/);
});

test("the session route is closed when the flag is off", async () => {
  const saved = { ...process.env };
  try {
    delete process.env.CHECKOUT_ENABLED;
    delete process.env.NEXT_PUBLIC_CHECKOUT_ENABLED;
    const { POST } = await import("../app/api/checkout/session/route");
    const res = await POST(new Request("http://localhost/api/checkout/session", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
    assert.equal(res.status, 404);
    process.env.CHECKOUT_ENABLED = "true";
    process.env.STRIPE_SECRET_KEY = "sk_live_blocked";
    delete process.env.ALLOW_LIVE_CHECKOUT;
    const live = await POST(new Request("http://localhost/api/checkout/session", { method: "POST", body: "{}", headers: { "content-type": "application/json" } }));
    assert.equal(live.status, 503);
    assert.match((await live.json()).message, /Live Stripe keys/);
  } finally {
    process.env = saved;
  }
});

test("the webhook route verifies Stripe signatures", async () => {
  const saved = { ...process.env };
  const store = tempStore();
  resetStoreForTests(store);
  try {
    process.env.STRIPE_SECRET_KEY = "sk_test_offline_checkout_suite";
    process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
    const { POST } = await import("../app/api/checkout/webhook/route");
    const opened = await openSession(store, [{ sku: "design:sa-z03-tiger", quantity: 1 }]);
    const payload = JSON.stringify(sessionEvent("checkout.session.completed", opened.sessionId, {}, "evt_signed_1"));
    const signed = stripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET });
    const send = (signature: string | null, body = payload) =>
      POST(new Request("http://localhost/api/checkout/webhook", {
        method: "POST",
        body,
        headers: signature ? { "stripe-signature": signature } : {},
      }));
    assert.equal((await send(null)).status, 400);
    const forged = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_wrong" });
    assert.equal((await send(forged)).status, 400);
    assert.equal((await send(signed, payload.replace("Test Buyer", "Evil Buyer"))).status, 400);
    assert.equal((await store.getOrderBySession(opened.sessionId)), undefined);
    const ok = await send(signed);
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.created, true);
    const order = await store.getOrderBySession(opened.sessionId);
    assert.deepEqual(order?.items[0].editions, [{ slug: "sa-z03-tiger", number: 1 }]);
    const replay = await (await send(signed)).json();
    assert.equal(replay.duplicate, true);
  } finally {
    process.env = saved;
    resetStoreForTests();
  }
});

test("duplicate events and replays never duplicate orders or edition numbers", async () => {
  const store = tempStore();
  const a = await openSession(store, [{ sku: "bundle:fire-goat-duo", quantity: 1 }]);
  const event = sessionEvent("checkout.session.completed", a.sessionId, {}, "evt_dup_1");
  const first = await handleEvent(event, store, "http://localhost");
  assert.equal(first.created, true);
  assert.equal(first.paidNow, true);
  assert.deepEqual(first.emails, ["confirmation", "admin"]);
  assert.deepEqual(await handleEvent(event, store, "http://localhost"), { duplicate: true });
  // Same session, new event id (Stripe can send both completed and async events).
  const again = await handleEvent(sessionEvent("checkout.session.async_payment_succeeded", a.sessionId, {}, "evt_dup_2"), store, "http://localhost");
  assert.equal(again.created, false);
  assert.equal(again.paidNow, false);
  assert.deepEqual(again.emails, []);
  const order = await store.getOrderBySession(a.sessionId);
  assert.deepEqual(order!.items[0].editions, [
    { slug: "fire-goat-ornament", number: 1 },
    { slug: "fire-goat-card", number: 1 },
  ]);
  const emails = (await store.outbox()).filter((e) => e.orderId === order!.id);
  assert.deepEqual(emails.map((e) => e.template), ["confirmation", "admin"]);
});

test("edition numbers increase per design across orders", async () => {
  const store = tempStore();
  const numbers: number[][] = [];
  for (let i = 0; i < 3; i++) {
    const s = await openSession(store, [{ sku: "design:sa-z08-goat", quantity: i + 1 }]);
    await handleEvent(sessionEvent("checkout.session.completed", s.sessionId), store, "http://localhost");
    const order = await store.getOrderBySession(s.sessionId);
    numbers.push(order!.items[0].editions.map((e) => e.number));
  }
  assert.deepEqual(numbers, [[1], [2, 3], [4, 5, 6]]);
  // Concurrent claims never hand out the same number.
  const claims = await Promise.all(Array.from({ length: 8 }, () => store.claimEditions("sa-z01-rat", 2)));
  assert.deepEqual(claims.flat().sort((x, y) => x - y), Array.from({ length: 16 }, (_, i) => i + 1));
});

test("delayed payments claim editions only once payment succeeds", async () => {
  const store = tempStore();
  const s = await openSession(store, [{ sku: "design:sa-z05-dragon", quantity: 1 }]);
  const pending = await handleEvent(sessionEvent("checkout.session.completed", s.sessionId, { payment_status: "unpaid" }), store, "http://localhost");
  assert.equal(pending.created, true);
  assert.equal(pending.paidNow, false);
  assert.deepEqual(pending.emails, []);
  let order = await store.getOrderBySession(s.sessionId);
  assert.equal(order?.status, "awaiting_payment");
  assert.deepEqual(order?.items[0].editions, []);
  await handleEvent(sessionEvent("checkout.session.async_payment_succeeded", s.sessionId, { payment_status: "paid" }), store, "http://localhost");
  order = await store.getOrderBySession(s.sessionId);
  assert.equal(order?.status, "paid");
  assert.deepEqual(order?.items[0].editions, [{ slug: "sa-z05-dragon", number: 1 }]);
  const failed = await openSession(store, [{ sku: "design:sa-z05-dragon", quantity: 1 }]);
  await handleEvent(sessionEvent("checkout.session.completed", failed.sessionId, { payment_status: "unpaid" }), store, "http://localhost");
  await handleEvent(sessionEvent("checkout.session.async_payment_failed", failed.sessionId, { payment_status: "unpaid" }), store, "http://localhost");
  assert.equal((await store.getOrderBySession(failed.sessionId))?.status, "payment_failed");
});

test("abandoned checkout emails need consent and go out once", async () => {
  const store = tempStore();
  const silent = await openSession(store, [{ sku: "design:sa-z02-ox", quantity: 1 }], {
    recovery: { optIn: false, email: "buyer@example.com" },
  });
  assert.deepEqual((await handleEvent(sessionEvent("checkout.session.expired", silent.sessionId), store, "http://localhost")).emails, []);
  const consented = await openSession(store, [{ sku: "design:sa-z02-ox", quantity: 1 }], {
    recovery: { optIn: true, email: "buyer@example.com" },
  });
  assert.deepEqual((await handleEvent(sessionEvent("checkout.session.expired", consented.sessionId), store, "http://localhost")).emails, ["abandoned"]);
  assert.deepEqual((await handleEvent(sessionEvent("checkout.session.expired", consented.sessionId), store, "http://localhost")).emails, []);
  const sent = (await store.outbox()).filter((e) => e.template === "abandoned");
  assert.equal(sent.length, 1);
  // Test mode never mails outside shipatoms.com.
  assert.deepEqual(sent[0].to, ["hello@shipatoms.com"]);
  const unsub = await openSession(store, [{ sku: "design:sa-z02-ox", quantity: 1 }], {
    recovery: { optIn: true, email: "buyer@example.com" },
  });
  const token = (await store.getCheckout(unsub.sessionId))!.recovery.token;
  assert.equal(await store.unsubscribe(token), true);
  assert.deepEqual((await handleEvent(sessionEvent("checkout.session.expired", unsub.sessionId), store, "http://localhost")).emails, []);
});

test("test mode only mails shipatoms.com", () => {
  assert.equal(testMode({ VERCEL_ENV: "preview", STRIPE_SECRET_KEY: "sk_live_x" }), true);
  assert.equal(testMode({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_test_x" }), true);
  assert.equal(testMode({ VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_x" }), false);
  assert.deepEqual(safeRecipients(["a@gmail.com"], {}), ["hello@shipatoms.com"]);
  assert.deepEqual(safeRecipients(["sam@shipatoms.com"], {}), ["sam@shipatoms.com"]);
  assert.deepEqual(safeRecipients(["a@gmail.com"], { VERCEL_ENV: "production", STRIPE_SECRET_KEY: "sk_live_x" }), ["a@gmail.com"]);
});

test("GA4 purchase is sent once per transaction", () => {
  const map = new Map<string, string>();
  const storage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v) };
  assert.equal(firstPurchase("SA-1", storage), true);
  assert.equal(firstPurchase("SA-1", storage), false);
  assert.equal(firstPurchase("SA-2", storage), true);
  assert.equal(firstPurchase("SA-1", storage), false);
});

test("emails carry editions, gift notes, Gerbers and unsubscribe links without emojis or em dashes", () => {
  const order = sampleOrder();
  const origin = "https://shipatoms.com";
  const confirmation = confirmationEmail(order, origin);
  assert.match(confirmation.html, /#001 \/ 250/);
  assert.match(confirmation.html, /LAUNCH15/);
  assert.match(confirmation.text, /Hang this one by the door/);
  const admin = adminEmail(order, origin);
  assert.deepEqual(admin.to, ["hello@shipatoms.com"]);
  assert.match(admin.html, /\/pcb-art\/marketplace\/gerbers\/fire-goat-ornament-gerbers\.zip/);
  assert.match(admin.html, /MEI/);
  assert.match(admin.text, /hide prices/);
  const abandoned = abandonedEmail(sampleCheckout(), origin);
  assert.match(abandoned.html, /api\/checkout\/unsubscribe\?token=/);
  assert.equal(abandoned.headers?.["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  const shipped = shippedEmail(order, origin);
  assert.match(shipped.text, /USPS/);
  for (const e of [confirmation, admin, abandoned, shipped]) {
    assert.doesNotMatch(e.html + e.text, /\u2014|&mdash;/);
    assert.doesNotMatch(e.html + e.text, /\p{Extended_Pictographic}/u);
    assert.match(e.html, /#eef6f1/);
  }
});

test("DIY fab estimates include ENIG gold", () => {
  const card = board(starterPresets[0]);
  assert.equal(priceGuide(card, "Elecrow", 5).amount, 17.55);
  assert.equal(priceGuide(card, "JLCPCB", 5).amount, 17.55);
  assert.equal(priceGuide(board(starterPresets[5]), "PCBWay", 5).amount, 33);
  // HASL boards keep the base rate.
  assert.equal(priceGuide(board(starterPresets[3]), "Elecrow", 5).amount, 2.25);
});
