"use client";
import { useEffect } from "react";
import { ActionButton } from "@/components/ShellKit";
import {
  bundleSavings,
  bundleSellable,
  bundleValue,
  bundles,
  designFor,
  money,
  retail,
  sellableDesigns,
} from "@/lib/checkout/catalog";
import { gaItem, trackEcommerce } from "@/lib/checkout/ga";
import { badgePath } from "@/lib/pcb-art-studio/originals";
import { cart } from "./cart";
import CartDrawer, { CartButton } from "./CartDrawer";

// Bundles and prices on the marketplace. Rendered only with checkout on.
export default function Bundles() {
  useEffect(() => {
    trackEcommerce("view_item_list", {
      item_list_id: "pcb_art_marketplace",
      item_list_name: "PCB Art Marketplace",
      items: [
        ...sellableDesigns.map((d) => gaItem(d.sku)),
        ...bundles.filter(bundleSellable).map((b) => gaItem(b.sku)),
      ],
    });
  }, []);
  const live = bundles.filter(bundleSellable);
  return (
    <section className="artBundles" aria-labelledby="bundles">
      <div className="artBundlesHead">
        <div>
          <div className="artByline">Finished boards</div>
          <h2 id="bundles">Bundles</h2>
        </div>
        <CartButton />
      </div>
      <p className="artPrices">
        Gold-finished collector boards: cards {money(retail.card.cents)},
        shaped boards {money(retail.shaped.cents)}, the ornament{" "}
        {money(retail.ornament.cents)}. Each comes with a numbered edition
        certificate. Free US shipping from $75.
      </p>
      <div className="artBundleGrid">
        {live.map((b) => (
          <article key={b.sku} className="artBundle">
            <div className="artBundleArt" aria-hidden="true">
              {b.components.slice(0, 3).map((slug) => (
                <img
                  key={slug}
                  src={designFor(slug)!.image}
                  alt=""
                  width="160"
                  height="200"
                  loading="lazy"
                />
              ))}
            </div>
            <h3>{b.name}</h3>
            <p>{b.summary}</p>
            <p className="artBundlePrice">
              <strong>{money(b.cents)}</strong>{" "}
              <s aria-label={"Separately " + money(bundleValue(b))}>
                {money(bundleValue(b))}
              </s>{" "}
              <span className="artSave">Save {money(bundleSavings(b))}</span>
            </p>
            <ActionButton primary onClick={() => cart.add(b.sku)}>
              Add bundle
            </ActionButton>
          </article>
        ))}
      </div>
      <p className="artLead">
        <a href={badgePath}>Need 25+ boards for an event or team?</a>
      </p>
      <CartDrawer />
    </section>
  );
}
