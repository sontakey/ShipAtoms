"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { ActionButton } from "@/components/ShellKit";
import {
  EDITION_SIZE,
  addons,
  bundleSavings,
  bundleSellable,
  bundles,
  designFor,
  money,
  nameLimit,
  cleanName,
} from "@/lib/checkout/catalog";
import { gaItem } from "@/lib/checkout/ga";
import { cart } from "./cart";
import CartDrawer, { CartButton } from "./CartDrawer";

// Direct checkout for one design. Rendered only when checkout is enabled.
export default function BuyPanel({ slug }: { slug: string }) {
  const design = designFor(slug);
  const [name, setName] = useState("");
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!design?.sellable) return;
    const items = [gaItem(design.sku)];
    track("view_item", { currency: "USD", value: items[0].price, items });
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
  const limit = nameLimit(slug);
  const valid = cleanName(slug, name).ok;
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
        <strong>{money(design.cents)}</strong> bare ENIG gold board, numbered
        out of {EDITION_SIZE}
      </p>
      <dl className="buyCompare">
        <div>
          <dt>ShipAtoms direct</dt>
          <dd>
            {money(design.cents)} for one board, checked and shipped to you
          </dd>
        </div>
        <div>
          <dt>DIY fab estimate</dt>
          <dd>
            {money(design.fabFiveCents)} for 5 with ENIG at JLCPCB, before
            shipping and taxes
          </dd>
        </div>
      </dl>
      {limit ? (
        <label className="buyName">
          Name in gold (optional, up to {limit} characters)
          <input
            type="text"
            value={name}
            maxLength={limit}
            autoComplete="off"
            onChange={(e) => setName(e.target.value.toUpperCase())}
            aria-invalid={!valid}
          />
          {!valid && <small role="alert">Use letters, numbers, spaces or &amp; . &apos; -</small>}
        </label>
      ) : null}
      <ActionButton
        primary
        disabled={!valid}
        onClick={() => {
          cart.add(design.sku, 1, name);
          setAdded(true);
        }}
      >
        {added ? "Added. Add another" : "Add to cart"}
      </ActionButton>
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
        Made to order: 5 to 10 business days at the fab, then 3 to 5 days to US
        addresses. Free US shipping from $75.
      </p>
      <CartDrawer />
    </section>
  );
}
