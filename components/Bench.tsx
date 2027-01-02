import { DemoCard } from "./DemoCard";
import { CodeBlock } from "./ReadingKit";
import unboltDemo from "@/data/unbolt-demo.json";
import { MerchantLink } from "@/components/MerchantLink";
import { FeaturedSlot } from "@/components/FeaturedSlot";
import { ScultaGuide } from "@/components/ScultaGuide";
import { FabPlaneGuide } from "@/components/FabPlaneGuide";
import { KouRouteGuide, kouRouteSections } from "@/components/KouRouteGuide";
import { thumbnailProps } from "@/lib/thumbnails";
import { Photo } from "./Photo";
import { ActionLink } from "./ShellKit";
import { Avatar } from "./Avatar";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { accountsBySlug } from "@/lib/source";
import { cardMedia } from "@/lib/cardMedia";
import { CardPreview, ReadingLayout } from "./ReadingKit";
import {
  SectionNav,
  DetailIntro,
  PageHero,
  Breadcrumb,
  RepositoryOwner,
} from "@/components/PageKit";
import { VoiceDetails } from "./VoiceDetails";
import { DailyLinks } from "./DailyTeaser";
import { BuildLogs } from "./BuildLogs";
import {
  DetailLayout,
  Panel,
  Specs,
  Questions,
  CardGrid,
  SectionHeading,
} from "@/components/LibraryKit";
import { BuildPack } from "./BuildPack";
import { ContextBar } from "./Copy";
import HardwareModelViewer from "./HardwareModelViewer";
import { hardwareModel, showPhotoCaption } from "@/lib/hardwareModels";
import { sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import Studio from "./Studio";
import { exhibits, exhibitIndex } from "@/lib/showcases";
import { Purchase } from "./Purchase";
import { base, index } from "@/lib";
import {
  sdkByProject,
  products,
  software,
  productPath,
  repoPath,
  boardCard,
  repoCard,
  specs,
  values,
  type Product,
  type Repo,
} from "@/lib/bench";
import projects from "@/data/projects.json";
import { platforms } from "@/lib/platforms";
import Directory, { BenchGrid } from "./BenchDirectory";
import { Schema } from "./Schema";
import "./bench.css";
export type Params = { params: Promise<{ slug: string }> };
export function Catalog({ hardware = false }: { hardware?: boolean }) {
  const path = hardware ? "/products" : "/software",
    title = index.get(path)!.name;
  const rows = hardware
    ? products.map((p) => ({
        ...boardCard(p),
        values: values(p),
        filters: {
          Brand: [p.brand],
          Chip: [p.chip],
          Category: [p.category],
          Wireless: p.wireless.split(/, |; /),
          Features: ["Display", "Audio", "Camera"].filter(
            (_, i) =>
              !/^(unknown|none\b|undocumented|unverified)/i.test(
                [p.display, p.audio, p.camera][i],
              ),
          ),
          Framework: p.frameworks,
        },
      }))
    : software.map((s) => {
        const boards = products.filter((p) =>
          s.compatibleHardware.includes(p.slug),
        );
        return {
          ...repoCard(s),
          stars: s.stars,
          pushed: s.pushedAt,
          filters: {
            Category: [s.category],
            Language: [s.language],
            License: [s.license],
            Platform: [...new Set(boards.map((p) => p.brand))],
            Chip: [...new Set(boards.map((p) => p.chip))],
          },
        };
      });
  return (
    <div className="wrap hardware-catalog">
      <Schema
        path={path}
        objects={[
          {
            "@type": "CollectionPage",
            name: title,
            url: base + path,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: rows.length,
              itemListElement: rows.map((r, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: base + r.href,
                name: r.name,
              })),
            },
          },
        ]}
      />
      <Breadcrumb>{title}</Breadcrumb>
      <PageHero
        art={hardware ? "devices" : "featured-software"}
        summary={
          hardware ? (
            <>
              A curated catalog of {products.length} popular hackable boards and
              modules verified against published board records. Compare two to
              four products for vibe coding with hardware. This is a selection,
              not every SKU ever sold. Explore{" "}
              <a href="/software">software and firmware</a>.
            </>
          ) : (
            <>
              {software.length} GitHub repositories for{" "}
              <a href="/products">hardware products</a>, checked December 26,
              2026. Includes host tools, libraries and firmware. Existing
              projects open in the project library.
            </>
          )
        }
      >
        {title}
      </PageHero>
      <SectionNav label="Catalog resources">
        {hardware ? (
          <a href="/showcase">Hardware studio</a>
        ) : (
          <a href="/pcb-tools">PCB viewers and converters</a>
        )}
        {hardware ? <a href="/products/iterx-a1">Iterx A1 PCB mill</a> : <>
          <a href="/software/iterxai">IterxAI desktop</a>
          <a href="/software/iterxlab--iterx-cli">Iterx CLI and MCP</a>
        </>}
        <a href="/catalog">Search the unified catalog</a>
      </SectionNav>
      <Directory
        rows={rows}
        labels={hardware ? Object.values(specs) : undefined}
      />
    </div>
  );
}
function Cards({
  id,
  title,
  items,
}: {
  id?: string;
  title: string;
  items: ReturnType<typeof boardCard | typeof repoCard>[];
}) {
  return items.length ? (
    <section id={id}>
      <SectionHeading meta={items.length}>{title}</SectionHeading>
      <BenchGrid items={items.slice(0, 6)} />
      {items.length > 6 && (
        <details className="supplement">
          <summary>More from this group ({items.length - 6})</summary>
          <BenchGrid items={items.slice(6)} />
        </details>
      )}
    </section>
  ) : null;
}
function Links({ ids }: { ids: string[] }) {
  const items = projects
    .filter((p) => ids.includes(p.slug))
    .map((p) => ({ href: "/projects/" + p.slug, title: p.repo }));
  return items.length ? (
    <section>
      <SectionHeading meta={items.length}>Related projects</SectionHeading>
      <CardPreview items={items} count={6} label="More projects" />
    </section>
  ) : null;
}
export function ProductPage({ p }: { p: Product }) {
  const model = exhibitIndex(p.slug),
    exhibit = exhibits[model];
  const path = productPath(p),
    specValues = values(p),
    src = p.image.path,
    im = p.image,
    platform = platforms.find((x) => x.slug === p.platformSlug);
  const starterProjects = p.relatedProjects.slice(0, 3);
  const photoCredit = (
    <span>
      <a href={im.sourceUrl}>{im.author}</a> ·{" "}
      {im.licenseUrl ? <a href={im.licenseUrl}>{im.license}</a> : im.license}{" "}
      {p.collection !== "microduck" && "· WebP conversion"}
    </span>
  );
  return (
    <div className="wrap hardware-catalog">
      <Schema
        path={path}
        objects={[
          {
            "@type": "TechArticle",
            about: {
              "@type": "Thing",
              name: p.brand + " " + p.name,
              description: p.summary,
            },
            headline: p.name,
            description: p.vibeCodingNotes,
            image: base + src,
          },
          {
            "@type": "FAQPage",
            mainEntity: p.faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          },
        ]}
      />
      <Breadcrumb parent={["/products", "Products"]}>{p.name}</Breadcrumb>
      <div className={exhibit ? "bc-hero sa-product" : "bc-hero"}>
        <DetailIntro
          title={p.name}
          facts={[
            ["Chip", p.chip],
            ["Flash", p.flash],
          ]}
          summary={p.summary}
          context={
            <small>
              {platform ? (
                <a href={"/platforms/" + p.platformSlug}>{p.brand}</a>
              ) : (
                p.brand
              )}{" "}
              / {p.category}
            </small>
          }
        >
          <div className="lead-actions">
            <ActionLink primary href={"/build-finder?device=" + p.slug}>
              Find builds
            </ActionLink>
            <MerchantLink name={p.name} button href={p.docsUrl}>Documentation</MerchantLink>
          </div>
        </DetailIntro>
        <figure>
          {exhibit ? (
            <Studio product={model} photoCredit={photoCredit} />
          ) : hardwareModel(p.slug) ? (
            <HardwareModelViewer slug={p.slug} photoCredit={photoCredit} />
          ) : (
            <Scene eager variant="frame" art={sceneFor("/products/" + p.slug)}>
              <img
                src={src}
                {...thumbnailProps(src, "(max-width: 760px) 90vw, 540px")}
                width={im.width}
                height={im.height}
                alt={im.alt}
                fetchPriority="high"
              />
            </Scene>
          )}
          {showPhotoCaption(p.slug) && <figcaption>{photoCredit}</figcaption>}
        </figure>
      </div>

      <ReadingLayout
        items={[
          ["specifications", "Specifications"],
          ["build-notes", "Build notes"],
          ["questions", "Questions"],
          ["explore-catalog", "Explore the catalog"],
        ]}
      >
        {exhibit && (
          <>
            <h2>Why hackers love it</h2>
            <p>{exhibit.story}</p>
            <SectionNav label="Related resources" wrap>
              <a href="/showcase">Hardware studio</a>
              <a href={"/catalog?q=" + encodeURIComponent(exhibit.name)}>
                Search catalog
              </a>
              <a
                href={
                  "/collections" +
                  (model === 0
                    ? "/stackchan"
                    : model === 2
                      ? "/cardputer"
                      : p.chip.includes("ESP32-S3")
                        ? "/esp32-s3"
                        : "")
                }
              >
                Device collections
              </a>
            </SectionNav>
          </>
        )}
        {exhibit && (
          <div className="sa-starters">
            <h2>Starter builds</h2>
            <SectionNav label="Starter builds" wrap>
              {starterProjects
                .map((slug) => projects.find((r) => r.slug === slug))
                .map(
                  (r) =>
                    r && (
                      <a key={r.slug} href={"/projects/" + r.slug}>
                        {r.repo}
                      </a>
                    ),
                )}
              {p.compatibleSoftware
                .slice(0, 2)
                .map((slug) => software.find((r) => r.slug === slug))
                .filter(
                  (r) => !r?.projectSlug || !starterProjects.includes(r.projectSlug),
                )
                .map(
                  (r) =>
                    r && (
                      <a key={r.slug} href={repoPath(r)}>
                        {r.repo}
                      </a>
                    ),
                )}
            </SectionNav>
          </div>
        )}
        <DetailLayout
          aside={
            <>
              <Panel id="build-notes" title="Vibe coding notes">
                <p>{p.vibeCodingNotes}</p>
                <p>{p.knownGotchas}</p>
              </Panel>
              <ContextBar slug={p.slug} />
              {p.slug === "m5stack-stackchan" && (
                <a href="/build-packs?q=stack">Compare StackChan build packs</a>
              )}
            </>
          }
        >
          <BuildLogs device={p.slug} />
          <Panel id="specifications" title="Specifications">
            <p>
              {p.referenceNote ||
                "Check the model and PCB revision against the linked documentation before wiring."}
            </p>
            <Specs
              rows={Object.values(specs).flatMap((key, i) =>
                specValues[i] === "Unverified"
                  ? []
                  : [[key, specValues[i]] as [string, string]],
              )}
            />
          </Panel>
        </DetailLayout>
        <DailyLinks path={path} />

        <Cards
          title={
            p.collection === "microduck"
              ? "Related repositories and guides"
              : "Software and firmware"
          }
          items={software
            .filter((s) => p.compatibleSoftware.includes(s.slug))
            .map(repoCard)}
        />
        <Links ids={p.relatedProjects} />
        <Cards
          title="Similar boards"
          items={
            p.relatedProducts?.map((id) =>
              boardCard(products.find((b) => b.slug === id)!),
            ) ??
            products
              .filter(
                (b) =>
                  b !== p && (p.chip === b.chip || p.category === b.category),
              )
              .sort(
                (a, b) => Number(b.chip === p.chip) - Number(a.chip === p.chip),
              )
              .slice(0, 4)
              .map(boardCard)
          }
        />
        <SectionHeading id="questions">Common questions</SectionHeading>
        <Questions items={p.faqs.map((f) => [f.question, f.answer])} />
        <SectionNav label="Board references">
          {p.slug === "m5stack-stackchan" && (
            <>
              <a href="/lessons/stackchan">Edit the face display</a>
              <a href="/collections/stackchan">
                M5Stack StackChan projects and firmware
              </a>
            </>
          )}
          {p.slug === "pollen-robotics-microduck" && (
            <a href="/lessons/microduck">Program motion</a>
          )}
          {p.collection === "microduck" && (
            <a href="/microduck">Microduck in 3D</a>
          )}
          {p.brand === "Espressif" && p.slug.includes("-devkit") && (
            <a href="/software/iterxai">Plan a carrier with IterxAI</a>
          )}
          {p.pinSource && <a href={p.pinSource}>Pin definitions</a>}
          {p.drawingUrl &&
            p.drawingUrl !== p.officialUrl &&
            p.drawingUrl !== p.docsUrl && <a href={p.drawingUrl}>Dimensions</a>}
          {p.schematicUrl && p.schematicUrl !== p.docsUrl && (
            <a href={p.schematicUrl}>Schematic</a>
          )}
          {p.memorySource && <a href={p.memorySource}>Memory reference</a>}
          {p.setupUrl && p.setupUrl !== p.officialUrl && (
            <a href={p.setupUrl}>Setup reference</a>
          )}
          <a href={"/products?compare=" + p.slug}>
            Compare {p.collection === "microduck" ? "robots" : "board"}
          </a>
        </SectionNav>
        <FeaturedSlot path={path} />
      </ReadingLayout>
      <Purchase boards={[p]} />
    </div>
  );
}
export function RepoPage({ s }: { s: Repo }) {
  const boards = products.filter(
      (p) =>
        s.compatibleHardware.includes(p.slug) ||
        p.compatibleSoftware.includes(s.slug),
    ),
    related = software.filter((r) => r !== s && r.category === s.category);
  const [owner, repoName] = s.repo.split("/");
  const flux = s.slug === "gokayfem--flux-topology-optimization";
  const unbolt = s.slug === "josssphzhou--unbolt";
  const kouroute = s.slug === "kouhei1970--kouroute";
  const name = unbolt ? "Unbolt" : flux ? "Flux" : repoName;
  const account = accountsBySlug.get(owner.toLowerCase());
  const image = cardMedia(repoPath(s));
  return (
    <div className="wrap hardware-catalog">
      <Schema
        path={repoPath(s)}
        objects={[
          {
            "@type": "SoftwareSourceCode",
            name: s.repo,
            codeRepository: s.url,
            description: s.description,
            programmingLanguage:
              s.language === "Unverified" ? undefined : s.language,
            dateModified: s.pushedAt || undefined,
            ...(!["Not stated", "See repository"].includes(s.license)
              ? { license: "https://spdx.org/licenses/" + s.license + ".html" }
              : {}),
          },
        ]}
      />
      <Breadcrumb parent={["/software", "Software"]}>{s.slug === "fabplane--fabdesk" ? "fabPlane" : name}</Breadcrumb>
      <DetailIntro
        title={
          <>
            {s.slug === "fabplane--fabdesk" ? "fabPlane" : name}
            <span className="sr-only"> · Software by {owner}</span>
          </>
        }
        summary={s.description}
        context={
          <RepositoryOwner
            name={owner}
            href={account?.href || "https://github.com/" + owner}
            avatar={
              <Avatar name={owner} url={ownerAvatar(owner)} />
            }
          />
        }
        facts={[
          ["Language", s.language],
          ["License", s.license],
          ["Stars", s.stars?.toLocaleString("en-US")],
          ["Last push", s.pushedAt.slice(0, 10)],
        ]}
        media={
          image && (
            <Photo
              priority
              src={image}
              alt={
                kouroute ? "KouRoute demo board after routing, shown as four copper layers: front, two inner layers and back, with tracks and vias" :
                unbolt ? "Seven groups of the M5Stack LLM630 Compute Kit separated along the assembly axis" :
                flux ? "Flux wing rib with a von Mises stress map between the mounting holes" :
                s.slug === "fabplane--fabdesk"
                  ? "fabPlane desktop project overview showing a routed circuit board and saved-board checks"
                  : s.slug === "open3dbuilds--open3dbuilds"
                  ? "open3dbuilds showing an adjustable phone stand in its physics sandbox on a desk"
                  : s.slug === "cpq--stm32"
                  ? "Live STM32 browser IDE with the Nucleo-C5A3ZG blink example open"
                  : s.slug === "wrong-nebula--sculta"
                    ? "Sculta four-view studio showing a flange with five holes from the front, right, top and an angle, beside its semantic edge selectors and check report"
                    : s.repo + " reference"
              }
              caption={
                kouroute ? "The four-layer demo board after routing. Image by Kouhei from the KouRoute repository, MIT." :
                unbolt ? "LLM630 Compute Kit (K143). Render by JosssphZhou from M5Stack CAD, MIT." :
                flux ? "Wing rib stress map from gokayfem’s Flux repository (MIT)." :
                s.slug === "fabplane--fabdesk"
                  ? "Desktop project overview from the fabPlane repository (Apache-2.0)."
                  : s.slug === "open3dbuilds--open3dbuilds"
                  ? "Image from the open3dbuilds repository (MIT): the adjustable phone stand example in the physics sandbox."
                  : s.slug === "cpq--stm32"
                  ? "Screenshot of the live IDE at cpq.github.io/stm32, with a generated Nucleo-C5A3ZG project open."
                  : s.slug === "wrong-nebula--sculta"
                    ? "Image from the Sculta README: the flange example rendered from four directions, with the named edges an agent can select and the watertight check report."
                    : /^\/(products|platform-photos)\//.test(image)
                      ? "Compatible hardware"
                      : undefined
              }
            />
          )
        }
      >
        <div className="lead-actions">
          <ActionLink primary href={s.url}>
            View on GitHub
          </ActionLink>
          <ActionLink href={s.url + "#readme"}>Readme</ActionLink>
          {/^https?:\/\//.test(s.homepage) && (
            <MerchantLink name={s.slug} button href={s.homepage}>Project site</MerchantLink>
          )}
        </div>
      </DetailIntro>
      <ReadingLayout
        items={[
          ...(s.slug === "wrong-nebula--sculta"
            ? [
                ["first-part", "Make a first part"],
                ["agent", "Connect an agent"],
              ]
            : []),
          ["usage", "Get started"],
          ...(kouroute ? kouRouteSections : []),
          ...(s.slug === "fabplane--fabdesk"
            ? [
                ["fabplane-workflow", "Design workflow"],
                ["fabplane-tools", "Desktop, CLI and MCP"],
                ["fabplane-builds", "Hardware builds"],
                ["fabplane-licenses", "Licenses and limits"],
              ]
            : []),
          ["snapshot", "Repository"],
          ...(boards.length ? [["compatible", "Hardware"]] : []),
          ...(related.length ? [["related-software", "Related software"]] : []),
          ["explore-catalog", "Explore the catalog"],
        ]}
      >
        <VoiceDetails slug={s.slug} />
        {s.slug === "wrong-nebula--sculta" && <ScultaGuide />}
        {s.slug === "pollen-robotics--microduck_rl" && (
          <BuildPack slug={s.slug} />
        )}
        <DetailLayout
          aside={
            <Panel id="snapshot" title="Repository snapshot">
              <p>
                {s.category} / {s.archived ? "Archived" : "GitHub"}
              </p>
              <small>Checked {s.verifiedDate}</small>
              <Specs
                rows={Object.entries({
                  ...(s.slug === "fabplane--fabdesk" ? { Delivery: "Desktop, CLI, MCP" } : {}),
                  Stars: s.stars,
                  Forks: s.forks ?? "Unverified",
                  Language: s.language,
                  License: s.license,
                  "Last push": s.pushedAt.slice(0, 10) || "Unverified",
                  Topics: s.topics.join(", ") || "None listed",
                })}
              />
            </Panel>
          }
        >
          <Panel id="usage" title={<>Using {name}</>}>
            {s.usage.split("\n\n").map((t, i) => <p key={i}>{t}</p>)}
            {unbolt && <>
              <CodeBlock label="Terminal" text="npx skills add JosssphZhou/unbolt" />
              <h3>First experiment</h3>
              <p>Choose Take apart. Rotate the head until you can see the gap between the display and its frame. Move the slider back toward the assembled position. Which edges meet first? The spacing in an exploded view helps you follow the layers. It does not measure clearance.</p>
              <DemoCard demo={unboltDemo} />
              <h3>Check the evidence</h3>
              <p>Open Info and compare the source of two parts. Of StackChan’s 21 groups, 10 come from official CAD, one borrows geometry from a related model and 10 are inferred. Choose Line drawing at the same angle and export the editable SVG. Compare its labels with the interactive GLB model. Both keep the evidence for each part.</p>
              <h3>Read a STEP assembly</h3>
              <p>In the <a href={s.url + "/blob/main/docs/images/llm630-en.svg"}>LLM630 drawing</a>, follow the compute board down to its socket on the carrier. The <a href="https://github.com/m5stack/M5_Hardware/blob/49f8ba5873e6414d56b2ce9a257cfbde892cae67/Products/K143_LLM630_Compute_Kit/Structures/LLM630_Compute_Kit.stp">M5Stack K143 STEP assembly</a> records the shapes and positions of the parts. Unbolt separates them into seven display groups. The web model omits the original CAD constraints.</p>
              <p>Explore the <a href={s.url + "/blob/main/docs/devices.md"}>device index</a>, <a href={s.url + "/releases/tag/v0.3.1"}>release films and K143 viewer</a> or <a href="/card-media/josssphzhou--unbolt.LICENSE.txt">image credits and licenses</a>.</p>
              <p>Compare <a href="/collections/stackchan">StackChan projects</a>, <a href="/collections/ai-hardware-design">AI hardware design tools</a> and <a href="/collections/ai-3d-printing">AI 3D printing projects</a>.</p>
            </>}
            {s.compatibilityNote?.split("\n\n").map((t, i) => <p key={"c" + i}>{t}</p>)}
            {flux && <p>Compare the <a href="/blog/text-to-cad">CAD workflows</a> for creating a starting shape or explore <a href="/software/open3dbuilds--open3dbuilds">parametric design in open3dbuilds</a>. View the <a href={s.url + "/blob/94daefe47b039f58c755d54381e77ff68b63762f/media/wing-rib.webp"}>original wing rib animation</a> and <a href="/card-media/gokayfem--flux-topology-optimization.LICENSE.txt">MIT notice</a>.</p>}
            {s.slug === "open3dbuilds--open3dbuilds" && (
              <p>
                For flat plates on Apple Silicon, explore <a href="/software/gokayfem--flux-topology-optimization">Flux topology optimization</a>. Learn more in the <a href="/blog/text-to-cad#browser-alternative">AI CAD and text-to-CAD guide</a>,
                the <a href="/compare/zoo-kittycad-vs-build123d">Zoo and build123d comparison</a>,
                and the <a href="/blog/3d-printing-for-beginners">3D printing guide for beginners</a>.
                Browse related tools in <a href="/collections/ai-hardware-design">AI hardware design</a> and{" "}
                <a href="/collections/ai-3d-printing">AI 3D printing</a>, or see where an enclosure fits in a{" "}
                <a href="/guides/vibe-hardware">vibe hardware build</a>.
              </p>
            )}
            {s.guideSections.length > 0 && (
              <>
                <h3>Upstream documentation</h3>
                <SectionNav label="Related resources">
                  {s.guideSections.map((t) => (
                    <a
                      key={t}
                      href={
                        t.endsWith(" library metadata")
                          ? s.url + "/blob/master/library.properties"
                          : t.endsWith(" overview")
                            ? s.slug === "cpq--stm32" ? s.homepage : s.url + "#readme"
                            : s.url +
                              "#" +
                              t
                                .toLowerCase()
                                .replace(/[^a-z0-9_ -]/g, "")
                                .replaceAll(" ", "-")
                      }
                    >
                      {t}
                    </a>
                  ))}
                </SectionNav>
              </>
            )}
          </Panel>
        </DetailLayout>
        {s.slug === "fabplane--fabdesk" && <FabPlaneGuide />}
        {kouroute && <KouRouteGuide />}
        <CardGrid
          compact
          items={[
            {
              title: "Build finder",
              href: "/build-finder",
              art: "projects",
              description: "Explore experiments for the hardware you own.",
            },
            {
              title: "Plan a build",
              href: "/build-planner",
              art: "manufacturing",
              description:
                "Choose hardware, list the parts and plan a first test.",
            },
          ]}
        />
        <Cards
          id="compatible"
          title="Compatible hardware and host workflows"
          items={boards.slice(0, 8).map(boardCard)}
        />
        {boards.length > 8 && (
          <details className="supplement">
            <summary>All compatible boards ({boards.length})</summary>
            <ul className="compact-links">{boards.map((b) => (
              <li key={b.slug}>
                <a href={productPath(b)}>{b.name}</a>
              </li>
            ))}</ul>
          </details>
        )}
        <Cards
          id="related-software"
          title="Related software"
          items={related.slice(0, 4).map(repoCard)}
        />
        {boards.length > 0 && (
          <Links
            ids={[
              ...new Set([
                ...Object.keys(sdkByProject).filter(
                  (id) => sdkByProject[id] === s.slug,
                ),
                ...boards.flatMap((b) => b.relatedProjects),
              ]),
            ].slice(0, 5)}
          />
        )}
      </ReadingLayout>
      <Purchase boards={boards.slice(0, 8)} />
    </div>
  );
}
