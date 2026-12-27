import type { Product } from "@/lib/bench";
import { purchase } from "@/lib/purchase";

export function Purchase({
  boards,
}: {
  boards: Product[];
}) {
  if (!boards.length) return null;
  const rows = boards.map((p) => ({ p, ...purchase(p) }));
  const amazon = rows.some((r) => r.amazon);
  const content = (
    <>
      {(amazon || rows.some((r) => r.sponsored)) && (
        <p className="buy-note">
          ShipAtoms may earn a commission from purchases through these links.
          {amazon &&
            " As an Amazon Associate I earn from qualifying purchases."}
        </p>
      )}
      {rows.map(({ p, model, store, sponsored, amazon, asin, variant }) => (
        <div className="buy-row" key={p.slug}>
          <strong>{model}</strong>
          <a
            href={store}
            data-board={p.slug}
            data-merchant={p.brand}
            data-purchase="manufacturer"
            rel={sponsored ? "sponsored noopener" : "noopener"}
          >
            {p.brand} official site
          </a>
          {amazon && (
            <a
              href={amazon}
              data-board={p.slug}
              data-merchant="Amazon"
              data-purchase={asin ? "amazon_listing" : "amazon_search"}
              rel="sponsored noopener"
            >
              {asin
                ? variant
                  ? "View on Amazon (" + variant + ")"
                  : "View on Amazon"
                : "Search Amazon for " + model}
            </a>
          )}
        </div>
      ))}
    </>
  );
  return (
    <details className="buy-panel">
      <summary>Hardware sourcing (optional)</summary>
      {content}
    </details>
  );
}
