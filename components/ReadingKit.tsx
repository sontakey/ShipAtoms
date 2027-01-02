import type { ReactNode } from "react";
export { CodeBlock } from "./CodeBlock";
import { ReadingNav } from "./ReadingNav";
import { CardGrid, SectionHeading, type Destination } from "./LibraryKit";

export function ReadingLayout({
  items,
  children,
  journal,
  browse,
  pillar,
}: {
  items: string[][];
  children: ReactNode;
  journal?: boolean;
  browse?: boolean;
  pillar?: boolean;
}) {
  if (!items.length) return <>{children}</>;
  return (
    <div className="reading-layout" data-browse={browse || undefined} data-pillar={pillar || undefined}>
      <ReadingNav items={items} />
      <div className={journal ? "reading-body journal-copy" : "reading-body"}>
        {children}
      </div>
    </div>
  );
}

// Only long-form pages need the disclosure. Keep it out of interactive grids.
export function CardPreview({
  items,
  count = 4,
  label = "Show more",
  compact = true,
}: {
  items: Destination[];
  count?: number;
  label?: string;
  compact?: boolean | "summary";
}) {
  return (
    <>
      <CardGrid compact={compact} items={items.slice(0, count)} />
      {items.length > count && (
        <details className="supplement">
          <summary>
            {label} ({items.length - count})
          </summary>
          <CardGrid compact={compact} items={items.slice(count)} />
        </details>
      )}
    </>
  );
}

export function ReadingLinks({
  id,
  title,
  items,
  compact,
}: {
  id: string;
  title: string;
  items: Destination[];
  compact?: boolean | "summary";
}) {
  if (!items.length) return null;
  return (
    <section className="reading-next" id={id}>
      <SectionHeading id={id + "-title"}>{title}</SectionHeading>
      <CardGrid compact={compact} items={items} />
    </section>
  );
}

function keepUnits(label: string) {
  return label.replace(/(\d) (?=[kMmunµ]?[VAWΩ](?![a-zA-Z]))/g, "$1\u00a0");
}

export function KeyFacts({
  rows,
  headers,
  unit = "",
}: {
  rows: string[][];
  headers: string[];
  unit?: string;
}) {
  return (
    <div className="reading-facts">
      {rows.map(([name, ...values]) => (
        <div key={name}>
          <strong>{keepUnits(name)}</strong>
          {values.length === 1 ? (
            <span>{keepUnits(values[0])}</span>
          ) : (
            <dl>
              {values.slice(0, 3).map((value, i) => (
                <div className="reference-pair" key={i}>
                  <dt>{keepUnits(headers[i + 1] ?? "")}</dt>
                  <dd>
                    {keepUnits(value + unit)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ))}
    </div>
  );
}
