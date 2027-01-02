// Pay a Stripe Checkout Session in TEST mode with the 4242 test card.
// Used by scripts/checkout-e2e.mjs. Refuses anything but a test session.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

async function frameWith(page, selector, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    for (const f of page.frames())
      if (await f.locator(selector).count().catch(() => 0)) return f;
    await page.waitForTimeout(300);
  }
  throw Error("No frame with " + selector);
}

export async function pay(url, { shots, email = "hello@shipatoms.com", viewport = { width: 1440, height: 900 }, browser: given } = {}) {
  if (!/^https:\/\/checkout\.stripe\.com\/[a-z]\/pay\/cs_test_/.test(url)) throw Error("Test sessions only");
  const browser = given ?? (await chromium.launch());
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: "load" });
  const form = await frameWith(page, "#shippingAddress-nameInput");
  await page.waitForTimeout(800);
  if (shots) await page.screenshot({ path: shots + ".png" });
  await form.locator("#linkAuthentication-emailInput").fill(email);
  await form.locator("#shippingAddress-nameInput").fill("E2E Buyer");
  const country = form.locator("#shippingAddress-countryInput");
  if (await country.isEnabled()) await country.selectOption("US");
  await form.locator("#shippingAddress-addressLine1Input").fill("100 Congress Ave");
  await page.keyboard.press("Escape");
  await form.locator("#shippingAddress-localityInput").fill("Austin");
  const state = form.locator("#shippingAddress-administrativeAreaInput");
  await state.waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
  if (await state.isEnabled().catch(() => false)) await state.selectOption("TX");
  await form.locator("#shippingAddress-postalCodeInput").fill("78701");
  // The card accordion lives in the payment element frame.
  const number = 'input[name="number"], #Field-numberInput, input[autocomplete="cc-number"]';
  const visible = async () => {
    for (const f of page.frames())
      if (await f.locator(number).first().isVisible().catch(() => false)) return f;
  };
  const waitVisible = async (ms) => {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      const f = await visible();
      if (f) return f;
      await page.waitForTimeout(300);
    }
  };
  // The Card section may already be opening; a click then would close it.
  let card = await waitVisible(5000);
  for (let i = 0; i < 2 && !card; i++) {
    // Exact text: a product named "... Card" must not match.
    const payFrame = await frameWith(page, 'text="Card"');
    await payFrame.locator('text="Card"').first().click();
    card = await waitVisible(8000);
  }
  if (!card) {
    await page.screenshot({ path: "/tmp/stripe-card-failed.png" });
    throw Error("Card fields did not open");
  }
  await card.locator('input[name="number"], #Field-numberInput, input[autocomplete="cc-number"]').first().fill("4242424242424242");
  await card.locator('input[name="expiry"], #Field-expiryInput, input[autocomplete="cc-exp"]').first().fill("12 / 34");
  await card.locator('input[name="cvc"], #Field-cvcInput, input[autocomplete="cc-csc"]').first().fill("123");
  const zip = card.locator('input[name="postalCode"], #Field-postalCodeInput');
  if (await zip.count()) await zip.first().fill("78701").catch(() => {});
  await page.waitForTimeout(800);
  if (shots) await page.screenshot({ path: shots + "-filled.png" });
  // Untick "Save my information" (Link), which otherwise asks for a phone.
  for (const f of page.frames()) {
    const save = f.getByRole("checkbox", { name: /Save my information/i });
    if (await save.count().catch(() => 0)) {
      if (await save.first().isChecked()) await save.first().click({ force: true }).catch(() => {});
    }
  }
  await page.waitForTimeout(500);
  let clicked = false;
  for (const f of [page.mainFrame(), ...page.frames()]) {
    const b = f.getByRole("button", { name: /^Pay$/ });
    if (await b.count().catch(() => 0)) {
      await b.last().click();
      clicked = true;
      break;
    }
  }
  if (!clicked) throw Error("No Pay button");
  try {
    await page.waitForURL((u) => !u.href.startsWith("https://checkout.stripe.com"), { timeout: 60000 });
  } catch (error) {
    await page.screenshot({ path: "/tmp/stripe-pay-failed.png" });
    // Stripe can show an hCaptcha check. Never script past it: stop and
    // let a person finish this payment by hand.
    if (page.frames().some((f) => f.url().includes("hcaptcha.com/captcha")))
      throw Error("Stripe showed a bot check. Pay this session by hand: " + url);
    throw error;
  }
  const landed = page.url();
  if (!given) await browser.close();
  else await page.close();
  return landed;
}


