import { isOwnerLogo } from "@/lib/cardMedia";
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
  media,
  detail,
  caption,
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
  media?: ReactNode;
  detail?: boolean;
  caption?: ReactNode;
  kinetic?: "lattice" | "orbit";
  portrait?: ReactNode;
  details?: ReactNode;
}) {
  if (detail)
    return (
      <DetailIntro
        title={children}
        identity={portrait}
        summary={summary}
        media={
          media ??
          (image && (
            <figure
              className="lead-media"
              data-shape={isOwnerLogo(image) ? "logo" : "reference"}
            >
              <img
                src={image}
                {...thumbnailProps(image, "(max-width: 760px) 84vw, 440px")}
                width={isOwnerLogo(image) ? 144 : 480}
                height={isOwnerLogo(image) ? 144 : 320}
                alt=""
                loading="eager"
                fetchPriority="high"
              />
              {caption && <figcaption>{caption}</figcaption>}
            </figure>
          ))
        }
      >
        {details}
      </DetailIntro>
    );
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
      {image && (
        <img
          className="hero-product"
          alt=""
          src={image}
          {...thumbnailProps(image, "320px")}
          width="320"
          height="220"
        />
      )}
      {kinetic && <Kinetic kind={kinetic} />}
    </div>
  );
}

export function SectionNav({
  label,
  children,
  wrap,
}: Content & { label: string; wrap?: boolean }) {
  if (wrap)
    return (
      <nav className="section-nav" aria-label={label} data-wrap="">
        {children}
      </nav>
    );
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
  context,
  title,
  summary,
  children,
  media,
  facts,
}: {
  identity?: ReactNode;
  context?: ReactNode;
  title: ReactNode;
  summary?: ReactNode;
  children?: ReactNode;
  media?: ReactNode;
  facts?: [string, ReactNode][];
}) {
  const values = facts?.filter(
    ([, value]) =>
      value != null &&
      value !== "" &&
      ![
        "Unverified",
        "Not stated",
        "See repository",
        "License unconfirmed",
        "NOASSERTION",
      ].includes(String(value)),
  );
  return (
    <div className="detail-lead">
      <div className="detail-intro">
        {context}
        <div className="detail-title">
          {identity}
          <h1>{title}</h1>
        </div>
        {summary && <p>{summary}</p>}
        {!!values?.length && (
          <dl className="lead-facts">
            {values.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children}
      </div>
      {media}
    </div>
  );
}

export function RepositoryOwner({
  name,
  href,
  avatar,
}: {
  name: string;
  href: string;
  avatar?: ReactNode;
}) {
  return (
    <a className="lead-owner" href={href}>
      {avatar || (
        <span aria-hidden="true">{name.slice(0, 1).toUpperCase()}</span>
      )}
      {name}
    </a>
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
