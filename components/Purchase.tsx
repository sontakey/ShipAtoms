import type { PurchaseBoard } from "@/lib/purchase";
import { purchase } from "@/lib/purchase";

export function Purchase({
  boards,
  flashHub = false,
}: {
  boards: PurchaseBoard[];
  flashHub?: boolean;
}) {
  if (!boards.length) return null;
  const rows = boards.map((p) => ({
    p,
    ...purchase(p, flashHub ? "flash" : "default"),
  }));
  const amazon = rows.some((r) => r.amazon);
  const content = (
    <>
      {(amazon || rows.some((r) => r.sponsored)) && (
        <p className="buy-note">
          {flashHub
            ? "We may earn commissions."
            : "ShipAtoms may earn a commission from purchases through these links."}
          {amazon &&
            " As an Amazon Associate I earn from qualifying purchases."}
        </p>
      )}
      {rows.map(
        ({ p, model, store, sponsored, network, amazon, asin, variant }) => (
          <div className="buy-row" key={p.slug}>
            <strong>{model}</strong>
            <a
              href={store}
              aria-label={flashHub ? model + " official site" : undefined}
              data-board={p.slug}
              data-merchant={p.brand}
              data-network={network}
              data-product={model}
              data-placement="where_to_buy"
              data-purchase="manufacturer"
              rel={sponsored ? "sponsored nofollow noopener" : "noopener"}
            >
              {flashHub ? "Official site" : p.brand + " official site"}
            </a>
            {amazon && (
              <a
                href={amazon}
                aria-label={
                  flashHub
                    ? (asin ? "View " : "Search for ") + model + " on Amazon"
                    : undefined
                }
                data-board={p.slug}
                data-network="amazon"
                data-product={model}
                data-placement="where_to_buy"
                data-merchant="Amazon"
                data-purchase={asin ? "amazon_listing" : "amazon_search"}
                rel="sponsored nofollow noopener"
              >
                {flashHub
                  ? "Amazon"
                  : asin
                    ? variant
                      ? "View on Amazon (" + variant + ")"
                      : "View on Amazon"
                    : "Search Amazon for " + model}
              </a>
            )}
          </div>
        ),
      )}
    </>
  );
  return (
    <details className={flashHub ? "buy-panel hub-buy" : "buy-panel"}>
      <summary>Hardware sourcing (optional)</summary>
      {content}
    </details>
  );
}
