import { Spotlight } from "@/components/Spotlight";
import { furtherReading } from "@/lib";
import { Features } from "@/components/Features";
import { Arrow } from "@/components/Arrow";
import { Library } from "@/components/Rails";
import { notFound } from "next/navigation";
import {
  sections,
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
import { Intro, Table, Related } from "@/components/Content";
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
export default async function Page({ params }: Props) {
  const s = (await params).section,
    path = "/" + s;
  if (!Object.hasOwn(sections, s)) notFound();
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
    <div
      className={
        s === "directory" ? "wrap blockpad directory-grid" : "wrap blockpad"
      }
    >
      {s === "directory" && <Library path={path} />}
      <div className="collection">
        <Schema path={path} objects={objects} />
        <Intro path={path} />
        {s === "directory" && (
          <div className="pills">
            <a href="/platforms">Compare hardware platforms</a>
            <a href="/build-planner">Plan a build</a>
          </div>
        )}
        {s === "directory" && (
          <div className="pillars">
            {topics.map((t, i) => {
              const art = ["silicon", "body", "layers"][i];
              return (
                <a key={t} href={"/directory/" + t}>
                  <picture>
                    <source type="image/avif" srcSet={"/" + art + ".avif"} />
                    <img
                      width={1120}
                      height={660}
                      fetchPriority="low"
                      src={"/" + art + ".webp"}
                      alt=""
                    />
                  </picture>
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
          <div className="pills">
            <a href="/charts/3d-print-tolerance-chart">
              Print tolerances <Arrow />
            </a>
            <a href="/tools/heat-set-insert-calculator">
              Insert calculator <Arrow />
            </a>
            <a href="/directory/body">
              Enclosure design <Arrow />
            </a>
          </div>
        )}
        {s === "esp32-projects" && (
          <div className="pills">
            <a href="/esp32-build-planner">
              Plan an ESP32 build <Arrow />
            </a>
            <a href="/tools/esp32-pinout">
              Identify your ESP32 pins <Arrow />
            </a>
            <a href="/blog/esp32-projects-for-beginners">
              Build a first button circuit <Arrow />
            </a>
            <a href="/esp32-projects/eink-displays-smarthome">
              Displays and smart home <Arrow />
            </a>
          </div>
        )}
        {s === "esp32-projects" && (
          <details>
            <summary>Browse categories</summary>
            <div className="pills">
              {categories.map((c) => (
                <a key={c.slug} href={path + "/" + c.slug}>
                  {c.name} ·{" "}
                  {projects.filter((p) => p.category_slug === c.slug).length}
                </a>
              ))}
            </div>
          </details>
        )}
        {s === "fab-mcps" && (
          <div className="pills">
            <a href="/guides/fab-mcps-and-apis">
              Factory API access <Arrow />
            </a>
            <a href="/tools/fab-estimator">
              Fab checks <Arrow />
            </a>
            <a href="/charts/pcb-fab-capabilities-matrix">
              Capabilities matrix <Arrow />
            </a>
          </div>
        )}
        {s === "vibe-manufacturing" && (
          <>
            <Table
              headers={["Review stage", "From bits to atoms"]}
              rows={pipeline}
            />
            <h2>Hardware workspaces</h2>
          </>
        )}
        {items ? (
          <>
            <Spotlight items={items} />
            <Finder items={items} priorityRow={s !== "vibe-manufacturing"} />
          </>
        ) : s === "tools" ? (
          <Features tools priorityRow />
        ) : (
          <Cards priorityRow items={resourceCards.filter((c) => c.tag === s)} />
        )}
        {s === "directory" && (
          <section className="related" id="data">
            <h2>Public data</h2>
            {endpoints.map((f) => (
              <a key={f} href={"/api/data/" + f}>
                {f} ↓
              </a>
            ))}
          </section>
        )}
        {s === "about" && (
          <div className="reading">
            <picture className="plate">
              <source
                media="(max-width:880px)"
                type="image/avif"
                srcSet="/silicon.avif"
              />
              <img
                className="wide"
                fetchPriority="high"
                src="/silicon.webp"
                alt="ShipAtoms board illustration"
              />
            </picture>
            <section id="method">
              <h2>How we count projects</h2>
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
            </section>
            <section id="badge">
              <h2>What does Atom-Ready mean?</h2>
              <p>
                We found a project STEP or STL file and checked a named license
                at the same revision for {Object.keys(evidence).length}{" "}
                repositories. Each badge links to the evidence on the project
                page. This is a file check. It does not certify fit, safety or
                permission for every use.
              </p>
            </section>
          </div>
        )}
        {s === "sitemap-html" && (
          <div className="map">
            {Array.from(
              new Set(
                pages
                  .filter((x) => x.section !== "site-map")
                  .map((x) => x.section),
              ),
            ).map((k) => (
              <section id={k} key={k}>
                <h2>{k}</h2>
                {k === "projects" &&
                  pages
                    .filter((x) => x.href.startsWith("/sitemap-html/"))
                    .map((p) => (
                      <a href={p.href} key={p.href}>
                        {p.name}
                      </a>
                    ))}
                {(k === "projects"
                  ? []
                  : pages.filter((x) => x.section === k)
                ).map((x) => (
                  <a href={x.href} key={x.href}>
                    {x.name}
                  </a>
                ))}
              </section>
            ))}
          </div>
        )}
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
      </div>
    </div>
  );
}
