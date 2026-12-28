import { thumbnailProps } from "@/lib/thumbnails";
import Kinetic from "./Kinetic";
import { SectionRail } from "./SectionRail";
import { SectionHeading } from "@/components/LibraryKit";
import { Scene } from "./Scene";
import type { ReactNode, ComponentProps } from "react";
import { Arrow } from "./Arrow";

type Content = { children: ReactNode };

export function PageHero({
  image,
  kinetic,
  art,
  children,
  summary,
  portrait,
  details,
}: Content & {
  art: string;
  summary?: ReactNode;
  image?: string;
  kinetic?: "lattice" | "orbit";
  portrait?: ReactNode;
  details?: ReactNode;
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
        {details}
      </div>
      {image && <img className="hero-product" alt="" src={image} {...thumbnailProps(image, "320px")} width="320" height="220" />}
      {kinetic && <Kinetic kind={kinetic} />}
    </div>
  );
}

export function SectionNav({ label, children }: Content & { label: string }) {
  return <SectionRail label={label}>{children}</SectionRail>;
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
      <SectionHeading id={headingId}>{title}</SectionHeading>
      {children}
    </section>
  );
}

export function SearchField({
  label = "Search catalog",
  ...props
}: Omit<ComponentProps<"input">, "type" | "aria-label"> & { label?: string }) {
  return (
    <input
      {...props}
      placeholder={props.placeholder || "Search"}
      aria-label={label}
      type="search"
    />
  );
}

export function DetailIntro({
  identity,
  byline,
  context,
  title,
  summary,
  children,
}: Content & {
  identity?: ReactNode;
  byline?: ReactNode;
  context: ReactNode;
  title: ReactNode;
  summary: ReactNode;
}) {
  return (
    <div className="detail-intro">
      {context}
      {identity ? (
        <div className="detail-title">
          {identity}
          <div>
            <h1>{title}</h1>
            {byline}
          </div>
        </div>
      ) : (
        <h1>{title}</h1>
      )}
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
      <SectionHeading id={id}>{children}</SectionHeading>
      <a href={href}>
        {action} <Arrow />
      </a>
    </div>
  );
}
