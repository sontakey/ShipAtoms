import type { Product } from "@/lib/bench";
import { purchase } from "@/lib/purchase";

export function Purchase({
  boards,
  compact = false,
}: {
  boards: Product[];
  compact?: boolean;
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
            data-purchase="manufacturer"
            rel={sponsored ? "sponsored noopener" : "noopener"}
          >
            {p.brand} official site
          </a>
          {amazon && (
            <a
              href={amazon}
              data-board={p.slug}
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
  return compact ? (
    <details className="buy-panel">
      <summary>Where to buy compatible hardware ({boards.length})</summary>
      {content}
    </details>
  ) : (
    <section className="buy-panel">
      <h2>Where to buy</h2>
      {content}
    </section>
  );
}
