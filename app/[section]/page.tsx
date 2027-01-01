import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { RelatedPillars } from "@/components/Pillar";
import { ProgramPage, ComparisonLinks } from "@/components/Programmatic";
import { HardwareThumb } from "@/components/ShellKit";
import { cardMedia } from "@/lib/cardMedia";
import { LogIndex } from "@/components/BuildLogs";
import { SectionHeading, LearningCTA, Panel } from "@/components/LibraryKit";
import { LinkSection, SectionNav } from "@/components/PageKit";
import { Scene } from "@/components/Scene";
import { Spotlight } from "@/components/Spotlight";
import { furtherReading } from "@/lib";
import { Features } from "@/components/Features";
import { Arrow } from "@/components/Arrow";
import { notFound } from "next/navigation";
import {
  sections,
  mapGroups,
  base,
  pageInfo,
  categories,
  resourceCards,
  pages,
  directory,
  endpoints,
  topics,
} from "@/lib";
import { group, sitesList, projects, all, evidence } from "@/lib/catalog";
import { CollectionPage, Table, Related } from "@/components/Content";
import { Cards } from "@/components/Cards";
import { Authors } from "@/components/Authors";
import { Schema } from "@/components/Schema";
import Finder from "@/components/Finder";
import { pipeline } from "@/lib/resources";
type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}
export async function generateMetadata({ params }: Props) {
  return pageInfo("/" + (await params).section);
}
function SiteMap() {
  const groups = Object.groupBy(pages, (page) => page.href.startsWith("/discoveries/") ? "discoveries" : page.section);
  const sections = Object.keys(groups).filter((key) => key !== "site-map");
  return (
    <>
      <SectionNav label="Jump to section">
        {sections.map((key) => (
          <a key={key} href={"#" + key}>
            {key.replaceAll("-", " ")}
          </a>
        ))}
      </SectionNav>
      <div className="map">
        {sections.map((key) => (
          <section id={key} key={key}>
            <SectionHeading meta={groups[key]!.length}>
              {key.replaceAll("-", " ")}
            </SectionHeading>
            {key === "authors" ? (
              <a href="/authors#directory">All authors <Arrow /></a>
            ) : (key === "projects" || Object.hasOwn(mapGroups, key)
              ? groups["site-map"]!.filter(p => key === "projects"
                  ? /^\/sitemap-html\/\d+$/.test(p.href)
                  : p.href.startsWith("/sitemap-html/" + key + "-"))
              : groups[key]!).map(
              (page, index) => (
                <a key={index} href={page.href}>
                  {cardMedia(page.href) && <HardwareThumb src={cardMedia(page.href)} />}
                  {page.name} <Arrow />
                </a>
              ),
            )}
          </section>
        ))}
      </div>
    </>
  );
}
export default async function Page({ params }: Props) {
  const s = (await params).section,
    path = "/" + s;
  if (!Object.hasOwn(sections, s)) notFound();
  if (s === "chips" || s === "how-to-flash") return <><ProgramPage path={path}/><PillarBacklink path={path}/></>;
  if (s === "authors") return <Authors />;
  const items =
    s === "esp32-projects"
      ? group("ESP32")
      : s === "additive-manufacturing"
        ? group("Additive")
        : s === "fab-mcps"
          ? group("MCP")
          : s === "vibe-manufacturing"
            ? [...sitesList, ...group("Design tools")]
            : s === "directory"
              ? directory
              : null;
  const objects: object[] = [
    {
      "@type": s === "about" ? "AboutPage" : "CollectionPage",
      name: sections[s][0],
      url: base + path,
      description: sections[s][1],
    },
  ];
  if (s === "about")
    objects.push({
      "@type": "Person",
      "@id": base + "/about#person",
      name: "Sameer Sontakey",
      url: base + "/about",
      worksFor: { "@id": base + "/#org" },
    });
  if (s === "build-logs") return <CollectionPage path={path}><LogIndex /><Schema path={path} objects={objects} /></CollectionPage>;
  if (s === "directory")
    for (const [name, slug] of [
      ["ESP32 projects", "esp32-projects"],
      ["Vibe manufacturing repositories", "vibe-tools"],
    ])
      objects.push({
        "@type": "Dataset",
        name,
        description:
          "Public repository metadata with license and category from the ShipAtoms catalog.",
        url: base + path + "#data",
        distribution: endpoints
          .filter((x) => x.startsWith(slug))
          .map((f) => ({
            "@type": "DataDownload",
            contentUrl: base + "/api/data/" + f,
            encodingFormat: f.endsWith("json")
              ? "application/json"
              : "text/csv",
          })),
      });
  return (
    <CollectionPage path={path}>
        <Schema path={path} objects={objects} />
        {s === "guides" && <RelatedPillars />}
        <PillarBacklink path={path}/>
        <LeadersLink from={path} />
        {s === "directory" && (
          <SectionNav label="Directory resources">
            <a href="/chips">Projects by chip</a>
            <a href="/submit">Submit your build</a>
            <a href="/badge">Get a badge</a>
            <a href="/platforms">Compare hardware platforms</a>
            <a href="/build-planner">Plan a build</a>
          </SectionNav>
        )}
        {s === "directory" && (
          <div className="pillars">
            {topics.map((t, i) => {
              const art = ["devices", "projects", "manufacturing"][i];
              return (
                <a key={t} href={"/directory/" + t}>
                  <Scene variant="tile" art={art} eager />
                  <span>
                    {t} <Arrow />
                  </span>
                </a>
              );
            })}
            <a href="#data">Download data ↓</a>
          </div>
        )}
        {s === "additive-manufacturing" && (
          <SectionNav label="Printing resources">
            <a href="/software/electronic-parts-3d">Electronic Parts 3D</a>
            <a href="/charts/3d-print-tolerance-chart">
              Print tolerances
            </a>
            <a href="/tools/heat-set-insert-calculator">
              Insert calculator
            </a>
            <a href="/directory/body">
              Enclosure design
            </a>
          </SectionNav>
        )}
        {s === "esp32-projects" && (
          <SectionNav label="ESP32 resources">
            <a href="/software/iterxai">Simulate an ESP32 carrier</a>
          <a href="/collections/voice-assistants">AI voice assistants</a>
            <a href="/build-finder">Find builds for your hardware</a>
            <a href="/esp32-build-planner">
              Plan an ESP32 build
            </a>
            <a href="/tools/esp32-pinout">
              Identify your ESP32 pins
            </a>
            <a href="/blog/esp32-projects-for-beginners">
              Build a first button circuit
            </a>
            <a href="/esp32-projects/eink-displays-smarthome">
              Displays and smart home
            </a>
          </SectionNav>
        )}
        {s === "esp32-projects" && (
          <details>
            <summary>Browse categories</summary>
            <SectionNav label="Project categories">
              {categories.map((c) => (
                <a key={c.slug} href={path + "/" + c.slug}>
                  {c.name} ·{" "}
                  {projects.filter((p) => p.category_slug === c.slug).length}
                </a>
              ))}
            </SectionNav>
          </details>
        )}
        {s === "fab-mcps" && (
          <>
          <p>Check what the server sends. The <a href="/software/iterxlab--iterx-cli">Iterx MCP server</a> can prepare Gerber files for review. A factory account connector may also expose quotes or orders, which need separate permission.</p>
          <SectionNav label="Fabrication resources">
            <a href="/guides/fab-mcps-and-apis">
              Factory API access
            </a>
            <a href="/projects/toolordie--fab">
              Shop MCP directory
            </a>
            <a href="/tools/fab-estimator">
              Fab checks
            </a>
            <a href="/charts/pcb-fab-capabilities-matrix">
              Capabilities matrix
            </a>
          </SectionNav>
          </>
        )}
        {s === "vibe-manufacturing" && (
          <>
            <Table
              headers={["Review stage", "From bits to atoms"]}
              rows={pipeline}
            />
            <p>Follow a design from <a href="/guides/prompt-to-hardware-prototype">prompt to working hardware</a>, then plan the <a href="/guides/evt-dvt-pvt">validation builds</a> before shipping.</p>
            <h2>Hardware workspaces</h2>
          </>
        )}
        {s === "tools" && (
          <SectionNav label="PCB art tools">
            <a href="/tools/pcb-art">Image to PCB art &amp; business card generator</a>
          </SectionNav>
        )}
        {s === "guides" && (
          <SectionNav label="PCB art guides">
            <a href="/guides/pcb-art/business-cards">PCB business cards</a>
            <a href="/guides/pcb-art/wall-art">PCB wall art &amp; coasters</a>
            <a href="/guides/pcb-art/badges">PCB conference badges</a>
            <a href="/guides/pcb-art/backlit-lamps">Backlit PCB art lamps</a>
            <a href="/guides/pcb-art/kicad">PCB art in KiCad</a>
          </SectionNav>
        )}
        {s === "compare" && <ComparisonLinks/>}
        {items ? (
          <>
            <Finder items={items} priorityRow={s !== "vibe-manufacturing"} />
            <Spotlight items={items} />
          </>
        ) : s === "tools" ? (
          <Features tools priorityRow />
        ) : (
          <Cards priorityRow items={resourceCards.filter((c) => c.tag === s)} />
        )}
        {s === "directory" && (
          <LinkSection id="data" title="Public data">
            {endpoints.map((f) => (
              <a key={f} href={"/api/data/" + f}>
                {f} ↓
              </a>
            ))}
          </LinkSection>
        )}
        {s === "about" && (
          <div className="about-panels">
            <Panel id="method" title="How we count projects" art="projects">
              <p>
                The catalog records public repository metadata. A repository can
                belong to several collections. Each has one page, so the{" "}
                {all.length} unique projects include overlaps across ESP32 and
                additive manufacturing.
              </p>
              <p>
                Stars and licenses are snapshots. Check the linked repository
                for the current terms, including any separate hardware license.
              </p>
            </Panel>
            <Panel id="badge" title="What does Atom-Ready mean?" art="manufacturing">
              <p>
                We found a project STEP or STL file and checked a named license
                at the same revision for {Object.keys(evidence).length}{" "}
                repositories. Each badge links to the evidence on the project
                page. This is a file check. It does not certify fit, safety or
                permission for every use.
              </p>
            </Panel>
            <LearningCTA title="Explore the source data" href="/data" art="research">Download verified records, read the schema and check reuse terms.</LearningCTA>
          </div>
        )}
        {s === "sitemap-html" && <SiteMap />}
        <Related
          hrefs={[
            ...furtherReading(path),
            "/directory",
            "/esp32-projects",
            "/additive-manufacturing",
            "/vibe-manufacturing",
            "/guides",
            "/charts",
            "/glossary",
            "/compare",
            "/tools",
          ].filter((h) => h !== path)}
        />
    </CollectionPage>
  );
}
