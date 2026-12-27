import { Scene } from "./Scene";
import type { ReactNode, ComponentProps } from "react";
import { Arrow } from "./Arrow";

type Content = { children: ReactNode };

export function PageHero({
  art,
  children,
  summary,
  portrait,
}: Content & {
  art: string;
  summary?: ReactNode;
  portrait?: ReactNode;
}) {
  return (
    <div
      className="scene scene-banner page-hero"
      data-visible=""
      data-art={art}
    >
      <div>
        <div className="hero-identity">
          {portrait}
          <h1>{children}</h1>
        </div>
        {summary && <p>{summary}</p>}
      </div>
    </div>
  );
}

export function Breadcrumb({
  parent,
  children,
}: Content & {
  parent?: [href: string, label: string];
}) {
  return (
    <nav className="trail" aria-label="Breadcrumb">
      <a href="/">Home</a> /{" "}
      {parent && (
        <>
          <a href={parent[0]}>{parent[1]}</a> /{" "}
        </>
      )}
      <span aria-current="page">{children}</span>
    </nav>
  );
}

export function LinkSection({
  title,
  id,
  children,
  headingId,
}: Content & {
  title: string;
  id: string;
  headingId?: string;
}) {
  return (
    <section className="related" id={id}>
      <h2 id={headingId}>{title}</h2>
      {children}
    </section>
  );
}

export function ReadingLink({ href, children }: Content & { href: string }) {
  return (
    <a href={href}>
      {children}{" "}
      <span>
        <Arrow />
      </span>
    </a>
  );
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <table className="facts">
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SearchField({
  label = "Search catalog",
  ...props
}: Omit<ComponentProps<"input">, "type" | "aria-label"> & { label?: string }) {
  return <input {...props} aria-label={label} type="search" />;
}

export function NoMatches() {
  return (
    <p role="status" className="no-matches">
      No matches. Try a shorter search or remove a filter.
    </p>
  );
}

export function DetailIntro({
  context,
  title,
  summary,
  children,
}: Content & {
  context: ReactNode;
  title: string;
  summary: ReactNode;
}) {
  return (
    <div className="detail-intro">
      {context}
      <h1>{title}</h1>
      <p>{summary}</p>
      {children}
    </div>
  );
}

export function ShelfHeading({
  children,
  href,
  action,
  id,
  art,
}: Content & {
  href: string;
  action: string;
  id?: string;
  art?: string;
}) {
  return (
    <div className={art ? "shelftop scene-shelf" : "shelftop"}>
      {art && <Scene variant="backdrop" art={art} />}
      <h2 id={id}>{children}</h2>
      <a href={href}>
        {action} <Arrow />
      </a>
    </div>
  );
}
