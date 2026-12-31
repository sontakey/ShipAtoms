import { ResourcePhoto } from "@/components/ShellKit";
import { MediaCredit } from "@/components/MediaCredit";
import { cardMedia } from "@/lib/cardMedia";
import { Fragment, type ReactNode } from "react";
import { illustrationFor } from "@/lib/sceneFor";
import { Scene } from "./Scene";
import { Arrow } from "./Arrow";

type Content = { children: ReactNode };

export function SectionHeading({
  children,
  id,
  tabIndex,
  meta,
  action,
}: Content & {
  id?: string;
  tabIndex?: number;
  meta?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <h2 className="section-heading" id={id} tabIndex={tabIndex}>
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
      <Scene eager art={art} variant="backdrop" />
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
  photoArt?: string;
};

// Prefer repository separators over splitting a word. Preserve copied text.
export function CardTitle({ children }: { children: string }) {
  if (!/[\/_]/.test(children)) return children;
  return children.split(/(?<=[\/_])/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {!i && /^[\w.-]+\//.test(children) ? (
        <span className="card-owner">{part}</span>
      ) : (
        part
      )}
    </Fragment>
  ));
}

// A single link per destination. Keep secondary links outside this component.
export function ResourceCard({
  item,
  position,
  summaryBelow = false,
  eager = false,
}: {
  item: Destination;
  position: number;
  summaryBelow?: boolean;
  eager?: boolean;
}) {
  const { href, title, description, meta, art, download } = item;
  const image = item.image || cardMedia(href);
  const photo = image && <ResourcePhoto src={image} square eager={eager} />;
  return (
    <a className="resource-link" href={href} download={download}>
      {photo && item.photoArt ? (
        <Scene eager={eager} art={item.photoArt}>
          {photo}
        </Scene>
      ) : (
        photo || <Scene eager={eager} art={art || illustrationFor(position)} />
      )}
      <span className="resource-copy">
        <MediaCredit href={href} src={image} />
        {meta && <small>{meta}</small>}
        <strong>
          <CardTitle>{title}</CardTitle>
        </strong>
        {!summaryBelow && description && <span>{description}</span>}
      </span>
      <Arrow />
      {summaryBelow && description && (
        <span className="resource-summary">{description}</span>
      )}
    </a>
  );
}

export function ResourceGrid({ children, compact = false }: Content & { compact?: boolean }) {
  return <div className={compact ? "resource-grid compact" : "resource-grid"}>{children}</div>;
}

export function CardGrid({
  items,
  compact = false,
  eagerCount = 0,
}: {
  items: Destination[];
  compact?: boolean | "summary";
  eagerCount?: number;
}) {
  if (!items.length) return null;
  return (
    <ResourceGrid compact={!!compact}>
      {items.map((item, i) => (
        <ResourceCard
          key={item.href}
          item={item}
          position={i}
          summaryBelow={compact === "summary"}
          eager={i < eagerCount}
        />
      ))}
    </ResourceGrid>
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
