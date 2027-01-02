# PCB art unit economics

Made-to-order single boards lose money. Stocked batches of 50 make a healthy margin, as long as enough of each batch sells. Launch US-only, with a small stocked assortment.

Figures were supplied on January 2, 2027. Recheck every rate before ordering. The tables come from `node scripts/pcb-art-economics.mjs`; change an input there and rerun.

## Inputs

| Item | Figure | Source or note |
|---|---|---|
| JLCPCB ENIG, cards | $17.55 for 5, $54.04 for 50, per design | tscircuit estimator. 5-board minimum per design. |
| JLCPCB ENIG, Fire Goat Ornament | about $33 for 5, $117 for 50 | Same estimator |
| JLCPCB ENIG, shaped boards, 50 | $44.60 (Koi) to $67.41 (Bluebonnet) | Each board's `template.json` |
| Fire Goat Card, 50 | $54.04 | Assumed equal to a zodiac card: same 63 x 88 mm frame |
| Inbound freight, small order | $12.50 | Global Standard Direct DDP, $12 to $13, forum-reported |
| Inbound freight, express | $28.00 | Express DDP, $25 to $31. Used for 4+ designs and for each 50-board batch. |
| US duty | 35% of the board price | JLCPCB prepaid DDP rate for PCBs, tariff page updated March 17, 2026. The Section 301 exclusion for plain 2- and 4-layer boards ends January 9, 2027. |
| Outbound US postage | $9.30 (range $8.40 to $10.20) | USPS Ground Advantage retail, 4 oz, Notice 123, effective October 4, 2026. New prices January 17, 2027. Commercial rates are lower. |
| Packaging | $1.25 per order | $1.00 to $1.50 |
| Certificate card | $0.30 per board | |
| Stripe | 2.9% + $0.30 | On price plus shipping charged |

Two models:

- **One-off:** each order triggers a 5-board run per design. We pay for 5 and sell 1. The other 4 sit unsold.
- **Stocked:** we buy 50 per design up front. Each sale carries 1/50 of the batch and its freight. This assumes the whole batch sells. The break-even column below shows how many must sell.

The zodiac set, duo and trio ship in one parcel. We use the 4 oz postage rate for every order, which understates postage for the 12-card set.

### US orders

| SKU | Price | Shipping charged | One-off margin | Stocked margin |
|---|---:|---:|---:|---:|
| Trading card (one design) | $29.00 | $6.95 | -$12.44 (-35%) | $21.74 (60%) |
| Shaped board, Koi Pendant | $34.00 | $6.95 | -$7.58 (-19%) | $26.85 (66%) |
| Shaped board, Bluebonnet | $34.00 | $6.95 | -$7.58 (-19%) | $26.23 (64%) |
| Fire Goat Ornament | $49.00 | $6.95 | -$13.87 (-25%) | $39.46 (71%) |
| Fire Goat Duo | $68.00 | $6.95 | -$19.42 (-26%) | $55.59 (74%) |
| Shaped Art Trio | $89.00 | $0.00 | -$8.91 (-10%) | $68.81 (77%) |
| 12-card Zodiac Set | $249.00 | $0.00 | -$84.98 (-34%) | $203.10 (82%) |

### International orders

We have no sourced international postage rate. Each cell is the most postage can cost before the order loses money, with $16.95 charged.

| SKU | One-off: postage must be under | Stocked: postage must be under |
|---|---:|---:|
| Trading card (one design) | $6.57 | $40.75 |
| Shaped board, Koi Pendant | $11.43 | $45.86 |
| Shaped board, Bluebonnet | $11.43 | $45.24 |
| Fire Goat Ornament | $5.14 | $58.47 |
| Fire Goat Duo | -$0.41 | $74.60 |
| Shaped Art Trio | $16.85 | $94.57 |
| 12-card Zodiac Set | -$59.22 | $228.86 |

### The $6.95 US shipping charge

Sending one board costs $9.95 to $11.75 (postage, packaging and certificate), so $6.95 loses $3.00 to $4.80 per order.

### Starter stock, 50 boards per design

| Design | Boards and duty | Freight | Total | Sold singly in the US, break even at |
|---|---:|---:|---:|---:|
| Fire Goat Ornament | $157.95 | $28.00 | $185.95 | 5 of 50 |
| Fire Goat Card | $72.95 | $28.00 | $100.95 | 5 of 50 |
| Koi Pendant | $60.21 | $28.00 | $88.21 | 4 of 50 |
| Crescent Moon | $77.02 | $28.00 | $105.02 | 4 of 50 |
| Hill Country | $71.75 | $28.00 | $99.75 | 4 of 50 |
| **Total, 5 designs** | | | **$579.88** | |

Adding all 12 zodiac cards at 50 each costs about $1211.45 more.

## What this means

- **Made to order does not work.** Every SKU loses money one-off, from -10% (Shaped Art Trio) to -35% (single card). The unsold 4 of every 5-board run are the cost.
- **Stocked works.** Margins run 60% to 82% once a batch sells through. Each launch design breaks even after 4 or 5 single sales out of 50.
- **Free shipping from $75 is fine for stocked bundles.** Shipping isn't what decides the margin there.
- **The $6.95 US shipping charge is below cost.** It loses $3.00 to $4.80 per order. Raise it to $9.95, or keep $6.95 as a deliberate subsidy and count it.
- **International is unproven.** We have no sourced international postage quote. Stocked single boards stay profitable only if postage for 4 oz is under about $40. That is plausible, but customs forms, duties for the buyer and lost-parcel risk are unknown. Launch US-only. Turn international on once we have a real USPS or Asendia rate.

## Recommended launch

Stock five designs at 50 boards each, about $580 landed:

- Fire Goat Ornament and Fire Goat Card (the Lunar New Year duo, February 6, 2027)
- Koi Pendant, Crescent Moon and Hill Country (the Shaped Art Trio)

Keep the 12 zodiac cards DIY-only until the first batch sells through. Stocking all 12 adds about $1,211. Keep Ginkgo and Bluebonnet DIY-only for now too, or add them in the second order.

Before launch:

1. Set shipping to US-only in `lib/checkout/catalog.ts` (`shippingCountries`). It still lists 10 countries.
2. Decide the US shipping price. It is $6.95 today.
3. Sell only stocked designs. Today direct checkout sells all 19 audited designs, which means one-off losses on anything not in stock.
4. Print certificate cards numbered 1 to 250 for each stocked design.
