import { DemoStrip } from "@/components/DemoStrip";
import { ProgramPage } from "@/components/Programmatic";
import { programPages } from "@/lib/programmatic";
import { SectionNav } from "@/components/PageKit";
import { LogDetail } from "@/components/BuildLogs";
import { logs } from "@/lib/build-logs";
import { Spotlight } from "@/components/Spotlight";
import { Platforms } from "@/components/Platforms";
import { furtherReading } from "@/lib";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { HardwareThumb } from "@/components/ShellKit";
import { cardMedia } from "@/lib/cardMedia";
import { index, pages, pageInfo, scoped, mapEntries } from "@/lib";
import { projects, projectCard } from "@/lib/catalog";
import { resources } from "@/lib/resources";
import {
  Article,
  Project,
  CollectionPage,
  Intro,
  Related,
} from "@/components/Content";
import Finder from "@/components/Finder";
import { Authors } from "@/components/Authors";
import { Schema } from "@/components/Schema";
type Props = { params: Promise<{ section: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return pages
    .filter(
      (p) =>
        p.href !== "/guides/vibe-manufacturing-platforms" &&
        p.href !== "/guides/pcb-art" &&
        p.href !== "/tools/pcb-art" &&
        p.section !== "collections" &&
        p.section !== "blog" &&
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
  if (programPages.some((p) => p.href === path))
    return <ProgramPage path={path} />;
  if (section === "build-logs") {
    const log = logs.find((item) => item.slug === slug);
    if (!log) notFound();
    return <LogDetail log={log} />;
  }
  if (section === "platforms") return <Platforms slug={slug} />;
  if (section === "sitemap-html") {
    const entries = mapEntries(slug);
    return (
      <div className="wrap blockpad">
        <Intro path={path} />
        <Schema path={path} />
        <div className="map">
          <section id="project-links">
            {entries.map((x) => (
              <a href={x.href} key={x.href}>
                {cardMedia(x.href) && <HardwareThumb src={cardMedia(x.href)} />}
                {x.name} <Arrow />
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
  if (section === "projects") return <Project slug={slug} />;
  const r = resources.find((r) => r.section === section && r.slug === slug);
  if (r) return <Article r={r} afterNote={r.section === "guides" && r.slug === "vibe-hardware"
    ? heading => heading === "Backplane" && (
      <figure>
        <img src="/card-media/backplane-viewers.webp" width={1600} height={1331}
          loading="lazy" style={{ width: "100%", height: "auto" }}
          alt="Backplane showing a 3D board and copper layout above the circuit schematic" />
        <figcaption>Design viewers in Backplane. Screenshot from the <a href="https://github.com/BackplaneWorks/Backplane">BackplaneWorks/Backplane README</a> (MIT).</figcaption>
      </figure>
    ) : r.section === "guides" && r.slug === "esp32-iphone-agent" ? heading => heading === "How it works, in plain English" && <DemoStrip project="onehumanbeing--esp32-iphone-agent" /> : undefined} />;
  const items =
    section === "directory"
      ? scoped(slug)
      : projects.filter((p) => p.category_slug === slug).map(projectCard);
  return (
    <CollectionPage path={path}>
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
      {section === "esp32-projects" && (
        <SectionNav label="ESP32 resources">
          <a href="/collections/voice-assistants">AI voice assistants</a>
          <a href="/esp32-build-planner">Plan an ESP32 build</a>
        </SectionNav>
      )}

      <>
        <Finder items={items} priorityRow={section !== "directory"} />
        <Spotlight items={items} />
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
    </CollectionPage>
  );
}
