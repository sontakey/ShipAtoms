// Renders the direct-checkout buy panel and cart with the public flag on and
// checks what a customer sees. Add-ons stay hidden unless their own flag is on.
import test from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_CHECKOUT_ENABLED = "true";
delete process.env.NEXT_PUBLIC_CHECKOUT_ADDONS;

const slugs = [
  "fire-goat-ornament",
  "fire-goat-card",
  "sa-z08-goat",
  "koi-lotus-pendant",
  "texas-bluebonnet-badge",
];

async function render(slug: string) {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: BuyPanel } = await import("../app/pcb-art/checkout/BuyPanel");
  return renderToStaticMarkup(createElement(BuyPanel, { slug }));
}
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

test("the flag-on buy panel shows no add-ons, no name field and no fab jargon", async () => {
  const { checkoutEnabled } = await import("../lib/checkout/flags");
  assert.equal(checkoutEnabled, true);
  for (const slug of slugs) {
    const html = await render(slug);
    const copy = text(html);
    assert.match(copy, /Buy the finished board/, slug);
    assert.match(copy, /Add to cart/, slug);
    // The edition note lives once in the page intro, not again in the panel.
    assert.doesNotMatch(copy, /Numbered edition certificate included/, slug);
    for (const banned of [
      /Add-ons/i,
      /acrylic/i,
      /gift sleeve/i,
      /clasp/i,
      /Name in gold/i,
      /\bENIG\b/,
      /FR-4/,
      /numbered out of/i,
      /\bbare\b/i,
    ])
      assert.doesNotMatch(copy, banned, slug + ": " + banned);
    // No text input: the only fields would be a custom name.
    assert.doesNotMatch(html, /<input[^>]*type="text"/, slug);
  }
});

test("the empty cart drawer uses plain copy and offers no add-ons", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: CartDrawer } = await import("../app/pcb-art/checkout/CartDrawer");
  const copy = text(renderToStaticMarkup(createElement(CartDrawer)));
  assert.match(copy, /gold-finished collector board/);
  assert.match(copy, /numbered edition certificate/);
  for (const banned of [/\bENIG\b/, /FR-4/, /\bbare\b/i, /acrylic/i, /Finish the gift/])
    assert.doesNotMatch(copy, banned);
});
