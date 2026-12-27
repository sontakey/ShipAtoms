import {Connections} from "@/components/Connections"
import { Spotlight } from "@/components/Spotlight";
import { Platforms } from "@/components/Platforms";
import { furtherReading } from "@/lib";
import { Library } from "@/components/Rails";
import { notFound } from "next/navigation";
import { index, pages, pageInfo, scoped, pageSize } from "@/lib";
import { all, projects, projectCard } from "@/lib/catalog";
import { resources } from "@/lib/resources";
import { Article, Project, Intro, Related } from "@/components/Content";
import Finder from "@/components/Finder";
import { Authors } from "@/components/Authors";
import { Schema } from "@/components/Schema";
type Props = { params: Promise<{ section: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return pages
    .filter(
      (p) =>
        p.section !== "collections" && p.section !== "blog" &&
        p.section !== "research" &&
        p.href.split("/").length === 3,
    )
    .map((p) => {
      const [, section, slug] = p.href.split("/");
      return { section, slug };
    });
}
export async function generateMetadata({ params }: Props) {
  const { section, slug } = await params;
  return pageInfo("/" + section + "/" + slug);
}
export default async function Page({ params }: Props) {
  const { section, slug } = await params,
    path = "/" + section + "/" + slug;
  if (!index.has(path)) notFound();
  if (section === "platforms") return <Platforms slug={slug} />;
  if (section === "sitemap-html") {
    const n = Number(slug);
    return (
      <div className="wrap blockpad">
        <Intro path={path} />
        <Schema path={path} />
        <div className="map">
          <section id="project-links">
            {all.slice((n - 1) * pageSize, n * pageSize).map((x) => (
              <a href={x.href} key={x.href}>
                {x.meta}
              </a>
            ))}
          </section>
        </div>
        <Related
          hrefs={[
            "/sitemap-html",
            ...pages
              .filter((x) => x.section === "site-map" && x.href !== path)
              .map((x) => x.href),
          ]}
        />
      </div>
    );
  }
  if (section === "authors") return <Authors slug={slug} />;
  if (section === "projects") return <><Project slug={slug} /><Connections href={"/projects/"+slug}/></>;
  const r = resources.find((r) => r.section === section && r.slug === slug);
  if (r) return <Article r={r} />;
  const items =
    section === "directory"
      ? scoped(slug)
      : projects.filter((p) => p.category_slug === slug).map(projectCard);
  return (
    <div
      className={
        section === "directory"
          ? "wrap blockpad directory-grid"
          : "wrap blockpad"
      }
    >
      {section === "directory" && <Library path={path} />}
      <div className="collection">
        <Schema
          path={path}
          objects={[
            {
              "@type": "CollectionPage",
              name: index.get(path)!.name,
              description: index.get(path)!.summary,
            },
          ]}
        />
        <Intro path={path} />
        {section === "esp32-projects" && (
          <div className="pills">
            <a href="/esp32-build-planner">Plan an ESP32 build</a>
          </div>
        )}
        {section === "directory" && (
          <img
            className="wide"
            alt={slug + " phosphor illustration"}
            src={
              "/" +
              (slug === "board"
                ? "silicon"
                : slug === "fab"
                  ? "layers"
                  : "body") +
              ".webp"
            }
          />
        )}
        <>
          <Spotlight items={items} />
          <Finder items={items} priorityRow={section !== "directory"} />
        </>
        <Related
          hrefs={[
            ...furtherReading(path),
            "/directory",
            "/esp32-projects",
            "/tools/esp32-pinout",
            "/fab-mcps",
          ]}
        />
      </div>
    </div>
  );
}
