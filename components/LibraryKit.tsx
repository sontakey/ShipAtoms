import type { ReactNode } from "react";
import { illustrationFor } from "@/lib/sceneFor";
import { Scene } from "./Scene";
import { Arrow } from "./Arrow";

type Content = { children: ReactNode };

export function SectionHeading({
  children,
  id,
  meta,
  action,
}: Content & {
  id?: string;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <h2 className="section-heading" id={id}>
      <span>{children}</span>
      {meta != null && <small>{meta}</small>}
      {action}
    </h2>
  );
}

// Keep the main column first in reading order, including on phones.
export function DetailLayout({
  children,
  aside,
}: Content & { aside?: ReactNode }) {
  return (
    <div className="detail-layout">
      <div>{children}</div>
      {aside && <aside>{aside}</aside>}
    </div>
  );
}

export function Panel({
  children,
  title,
  id,
  art,
}: Content & {
  title: ReactNode;
  id?: string;
  art?: string;
}) {
  return (
    <section id={id} className="library-panel">
      {art && <Scene variant="backdrop" art={art} />}
      <SectionHeading>{title}</SectionHeading>
      {children}
    </section>
  );
}

export function Specs({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="spec-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LearningCTA({
  href,
  title,
  children,
  art,
}: Content & {
  href: string;
  title: string;
  art: string;
}) {
  return (
    <a className="learn-cta" href={href}>
      <Scene art={art} variant="backdrop" />
      <span>
        <strong>
          {title} <Arrow />
        </strong>
        <span>{children}</span>
      </span>
    </a>
  );
}

export type Destination = {
  href: string;
  title: string;
  description?: ReactNode;
  meta?: ReactNode;
  art?: string;
  download?: boolean;
  image?: string;
};

// A single link per destination. Keep secondary links outside this component.
export function ResourceCard({
  item,
  position,
}: {
  item: Destination;
  position: number;
}) {
  const { href, title, description, meta, art, download, image } = item;
  return (
    <a className="resource-link" href={href} download={download}>
      {image ? (
        <img
          loading="lazy"
          className="resource-photo"
          alt=""
          width="120"
          height="120"
          src={image}
        />
      ) : (
        <Scene art={art || illustrationFor(position)} />
      )}
      <span className="resource-copy">
        {meta && <small>{meta}</small>}
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </span>
      <Arrow />
    </a>
  );
}

export function CardGrid({
  items,
  compact = false,
}: {
  items: Destination[];
  compact?: boolean;
}) {
  if (!items.length) return null;
  return (
    <div className={compact ? "resource-grid compact" : "resource-grid"}>
      {items.map((item, i) => (
        <ResourceCard key={item.href} item={item} position={i} />
      ))}
    </div>
  );
}

export function Questions({
  items,
  expanded = false,
}: {
  items: ReadonlyArray<readonly [string, string]>;
  expanded?: boolean;
}) {
  return (
    <div className="question-list">
      {items.map(([q, a], i) =>
        expanded ? (
          <div id={"question-" + i} key={q}>
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ) : (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ),
      )}
    </div>
  );
}

export function PreviewLabel({ text }: { text?: string }) {
  return text ? <small className="preview-label">{text}</small> : null;
}
