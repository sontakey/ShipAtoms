"use client";
import { useEffect, useState } from "react";
import { ActionButton } from "@/components/ShellKit";
import {
  EDITION_SIZE,
  addons,
  bundleSavings,
  bundleSellable,
  bundles,
  customerLabel,
  designFor,
  editionNote,
  leadTime,
  money,
} from "@/lib/checkout/catalog";
import { gaItem, trackEcommerce } from "@/lib/checkout/ga";
import { cart } from "./cart";
import CartDrawer, { CartButton } from "./CartDrawer";

// Direct checkout for one design. Rendered only when checkout is enabled.
// Boards are sold as drawn: custom text is a DIY remix in the studio.
export default function BuyPanel({ slug }: { slug: string }) {
  const design = designFor(slug);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!design?.sellable) return;
    const items = [gaItem(design.sku)];
    trackEcommerce("view_item", { currency: "USD", value: items[0].price, items });
  }, [design]);
  if (!design) return null;
  if (!design.sellable)
    return (
      <section className="buyPanel" aria-label="Direct checkout">
        <h2>Order from a fab</h2>
        <p>
          Direct checkout is not open for this design. Its files did not pass
          our Gerber check, so order it from a fab below.
        </p>
      </section>
    );
  const related = bundles.filter(
    (b) => b.components.includes(slug) && bundleSellable(b),
  );
  return (
    <section className="buyPanel" aria-labelledby="buy-title">
      <div className="buyHead">
        <h2 id="buy-title">Buy the finished board</h2>
        <CartButton />
      </div>
      <p className="buyPrice">
        <strong>{money(design.cents)}</strong> {customerLabel.toLowerCase()}
      </p>
      <p className="buyEdition">
        {editionNote}, numbered out of {EDITION_SIZE}.
      </p>
      <dl className="buyCompare">
        <div>
          <dt>From ShipAtoms</dt>
          <dd>{money(design.cents)} for one finished board, shipped to you</dd>
        </div>
        <div>
          <dt>Make it yourself</dt>
          <dd>
            About {money(design.fabFiveCents)} for 5 from JLCPCB with gold
            finish, before shipping and taxes
          </dd>
        </div>
      </dl>
      <ActionButton
        primary
        onClick={() => {
          cart.add(design.sku, 1);
          setAdded(true);
        }}
      >
        {added ? "Added. Add another" : "Add to cart"}
      </ActionButton>
      {addons.length > 0 && (
        <div className="buyAddons">
          <h3>Add-ons</h3>
          <ul>
            {addons.map((a) => (
              <li key={a.sku}>
                <span>{a.name}</span>
                <button type="button" onClick={() => cart.add(a.sku)}>
                  +{money(a.cents)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {related.map((b) => (
        <div className="buyBundle" key={b.sku}>
          <div>
            <strong>{b.name}</strong>
            <span>
              {money(b.cents)} · save {money(bundleSavings(b))}
            </span>
          </div>
          <button type="button" onClick={() => cart.add(b.sku)}>
            Add bundle
          </button>
        </div>
      ))}
      <p className="buyNote">
        Made to order: {leadTime.fabDays} to make, then {leadTime.usTransit}{" "}
        to US addresses. Free US shipping from $75.
      </p>
      <CartDrawer />
    </section>
  );
}
