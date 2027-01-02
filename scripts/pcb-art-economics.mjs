// Unit economics for PCB art direct checkout. Prints the Markdown tables in
// docs/pcb-art-unit-economics.md. Change an input below and rerun:
//
//   node scripts/pcb-art-economics.mjs
//
// Every input is a figure supplied on 2027-01-02 (see the doc for sources)
// or a labeled assumption.
const input = {
  fab5: { card: 17.55, shaped: 17.55, ornament: 33 }, // JLCPCB ENIG, 5 boards of one design
  fab50: {
    card: 54.04, // zodiac cards; the Fire Goat Card uses the same 63 x 88 frame (assumption)
    "crescent-moon-pagoda": 57.05,
    "ginkgo-leaf-veins": 58.99,
    "hill-country-ridges": 53.15,
    "koi-lotus-pendant": 44.6,
    "texas-bluebonnet-badge": 67.41,
    ornament: 117,
  },
  inboundSmall: 12.5, // Global Standard Direct DDP, $12 to $13, one small order
  inboundLarge: 28, // express DDP, $25 to $31; used for 4+ designs or a 50-board batch
  duty: 0.35, // JLCPCB prepaid DDP rate for PCBs, on the board price
  postage: { low: 8.4, mid: 9.3, high: 10.2 }, // USPS Ground Advantage retail, 4 oz
  packaging: 1.25, // $1.00 to $1.50 per order
  certificate: 0.3, // per board
  stripePct: 0.029,
  stripeFixed: 0.3,
  usShipping: 6.95,
  intlShipping: 16.95,
  freeFrom: 75,
};

const skus = [
  { name: "Trading card (one design)", price: 29, boards: [["card", "card"]] },
  { name: "Shaped board, Koi Pendant", price: 34, boards: [["shaped", "koi-lotus-pendant"]] },
  { name: "Shaped board, Bluebonnet", price: 34, boards: [["shaped", "texas-bluebonnet-badge"]] },
  { name: "Fire Goat Ornament", price: 49, boards: [["ornament", "ornament"]] },
  { name: "Fire Goat Duo", price: 68, boards: [["ornament", "ornament"], ["card", "card"]] },
  {
    name: "Shaped Art Trio",
    price: 89,
    boards: [["shaped", "koi-lotus-pendant"], ["shaped", "crescent-moon-pagoda"], ["shaped", "hill-country-ridges"]],
  },
  { name: "12-card Zodiac Set", price: 249, boards: Array.from({ length: 12 }, () => ["card", "card"]) },
];

const money = (n) => (n < 0 ? "-$" : "$") + Math.abs(n).toFixed(2);
const pct = (n) => Math.round(n * 100) + "%";
const shippingCharged = (price, intl) => (intl ? input.intlShipping : price >= input.freeFrom ? 0 : input.usShipping);

// Board cost for one order. One-off: a 5-board batch per design, with four
// boards left unsold. Stocked: 1/50 of a 50-board batch plus its freight.
function boardCost(sku, mode) {
  if (mode === "oneoff") {
    const fab = sku.boards.reduce((s, [kind]) => s + input.fab5[kind], 0);
    const freight = sku.boards.length >= 4 ? input.inboundLarge : input.inboundSmall;
    return fab * (1 + input.duty) + freight;
  }
  return sku.boards.reduce(
    (s, [, key]) => s + (input.fab50[key] / 50) * (1 + input.duty) + input.inboundLarge / 50,
    0,
  );
}
function row(sku, mode, intl) {
  const ship = shippingCharged(sku.price, intl);
  const revenue = sku.price + ship;
  const stripe = revenue * input.stripePct + input.stripeFixed;
  const fixed = boardCost(sku, mode) + input.packaging + input.certificate * sku.boards.length + stripe;
  if (intl) {
    // No sourced international postage: report what postage would break even.
    return { revenue, breakEvenPostage: revenue - fixed };
  }
  const cost = fixed + input.postage.mid;
  return { revenue, cost, margin: revenue - cost, pctMargin: (revenue - cost) / revenue };
}

const lines = [];
lines.push("### US orders", "");
lines.push("| SKU | Price | Shipping charged | One-off margin | Stocked margin |");
lines.push("|---|---:|---:|---:|---:|");
for (const sku of skus) {
  const a = row(sku, "oneoff", false);
  const b = row(sku, "stocked", false);
  lines.push(
    "| " + sku.name + " | " + money(sku.price) + " | " + money(shippingCharged(sku.price, false)) + " | " +
      money(a.margin) + " (" + pct(a.pctMargin) + ") | " + money(b.margin) + " (" + pct(b.pctMargin) + ") |",
  );
}
lines.push("", "### International orders", "");
lines.push("We have no sourced international postage rate. Each cell is the most postage can cost before the order loses money, with $16.95 charged.", "");
lines.push("| SKU | One-off: postage must be under | Stocked: postage must be under |");
lines.push("|---|---:|---:|");
for (const sku of skus)
  lines.push("| " + sku.name + " | " + money(row(sku, "oneoff", true).breakEvenPostage) + " | " + money(row(sku, "stocked", true).breakEvenPostage) + " |");

// Shipping charged versus what it costs to send.
const sendCost = (p) => p + input.packaging + input.certificate;
lines.push("", "### The $6.95 US shipping charge", "");
lines.push(
  "Sending one board costs " + money(sendCost(input.postage.low)) + " to " + money(sendCost(input.postage.high)) +
    " (postage, packaging and certificate), so $6.95 loses " +
    money(sendCost(input.postage.low) - input.usShipping) + " to " + money(sendCost(input.postage.high) - input.usShipping) + " per order.",
);

// Starter stock: 50 boards of each launch design, one express freight each.
const launch = [
  ["Fire Goat Ornament", "ornament", 49],
  ["Fire Goat Card", "card", 29],
  ["Koi Pendant", "koi-lotus-pendant", 34],
  ["Crescent Moon", "crescent-moon-pagoda", 34],
  ["Hill Country", "hill-country-ridges", 34],
];
let total = 0;
lines.push("", "### Starter stock, 50 boards per design", "");
lines.push("| Design | Boards and duty | Freight | Total | Sold singly in the US, break even at |");
lines.push("|---|---:|---:|---:|---:|");
for (const [name, key, price] of launch) {
  const boards = input.fab50[key] * (1 + input.duty);
  const batch = boards + input.inboundLarge;
  total += batch;
  // What one single-board US order leaves after sending and Stripe.
  const revenue = price + input.usShipping;
  const perOrder = revenue - (revenue * input.stripePct + input.stripeFixed) - sendCost(input.postage.mid);
  lines.push(
    "| " + name + " | " + money(boards) + " | " + money(input.inboundLarge) + " | " + money(batch) + " | " +
      Math.ceil(batch / perOrder) + " of 50 |",
  );
}
lines.push("| **Total, 5 designs** | | | **" + money(total) + "** | |");
const zodiac = 12 * (input.fab50.card * (1 + input.duty) + input.inboundLarge);
lines.push("", "Adding all 12 zodiac cards at 50 each costs about " + money(zodiac) + " more.");
console.log(lines.join("\n"));
