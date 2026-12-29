import { ScultaGuide } from "@/components/ScultaGuide";
import { SectionNav, DetailIntro, PageHero, Breadcrumb } from "@/components/PageKit";
import { VoiceDetails } from "./VoiceDetails";
import { DailyLinks } from "./DailyTeaser";
import { BuildLogs } from "./BuildLogs";
import {
  DetailLayout,
  Panel,
  Specs,
  Questions,
  LearningCTA,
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
import { base, index, pageInfo } from "@/lib";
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
        {hardware ? <a href="/showcase">Hardware studio</a> : <a href="/pcb-tools">PCB viewers and converters</a>}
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
  title,
  items,
}: {
  title: string;
  items: ReturnType<typeof boardCard | typeof repoCard>[];
}) {
  return items.length ? (
    <section>
      <SectionHeading meta={items.length}>{title}</SectionHeading>
      <BenchGrid items={items} />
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
      <CardGrid compact items={items} />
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
  const photoCredit = (
    <span>
      <a href={im.sourceUrl}>{im.author}</a> ·{" "}
      {im.licenseUrl ? (
        <a href={im.licenseUrl}>{im.license}</a>
      ) : (
        im.license
      )}{" "}
      {p.collection !== "microduck" && "· WebP conversion"}
    </span>
  );
  return (
    <div className="wrap hardware-catalog">
      <Schema
        path={path}
        objects={[
          {
            "@type": "Product",
            name: p.name,
            brand: { "@type": "Brand", name: p.brand },
            image: base + src,
            description: p.summary,
            url: base + path,
            additionalProperty: Object.values(specs).map((name, i) => ({
              "@type": "PropertyValue",
              name,
              value: specValues[i],
            })),
          },
          {
            "@type": "TechArticle",
            headline: pageInfo(path).title,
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
      <div
        className={
          p.collection === "microduck"
            ? "bc-hero duckArt"
            : exhibit
              ? "bc-hero sa-product"
              : "bc-hero"
        }
      >
        <DetailIntro
          title={p.name}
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
          <SectionNav label="Related resources">
            <a href={"/build-finder?device=" + p.slug}>Find builds with this device</a>
            {p.slug === "m5stack-stackchan" && <><a href="/lessons/stackchan">Edit the face display</a><a href="/collections/stackchan">M5Stack StackChan projects and firmware</a></>}
            {p.slug === "pollen-robotics-microduck" && <a href="/lessons/microduck">Program motion</a>}
            {p.collection === "microduck" && (
              <a href="/microduck">Microduck in 3D</a>
            )}
            {p.docsUrl === p.officialUrl && (
              <a href={p.docsUrl}>Technical reference</a>
            )}
            {p.pinSource && <a href={p.pinSource}>Pin definitions</a>}
            {p.docsUrl !== p.officialUrl && (
              <a href={p.docsUrl}>Documentation</a>
            )}
            {p.drawingUrl &&
              p.drawingUrl !== p.officialUrl &&
              p.drawingUrl !== p.docsUrl && (
                <a href={p.drawingUrl}>Dimensions</a>
              )}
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
                width={im.width}
                height={im.height}
                alt={im.alt}
                fetchPriority="high"
              />
            </Scene>
          )}
          {showPhotoCaption(p.slug) && (
            <figcaption>{photoCredit}</figcaption>
          )}
        </figure>
      </div>
      {exhibit && (
        <>
          <div className="sa-facts">
            <strong>{p.chip}</strong>
            <span>{p.flash}</span>
            <span>{p.wireless}</span>
          </div>
          <h2>Why hackers love it</h2>
          <p>{exhibit.story}</p>
          <SectionNav label="Related resources">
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
          <SectionNav label="Related resources">
            {p.relatedProjects
              .slice(0, 3)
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
            <Panel title="Vibe coding notes">
              <p>{p.vibeCodingNotes}</p>
              <p>{p.knownGotchas}</p>
            </Panel>
            <ContextBar slug={p.slug} />
            {p.slug === "m5stack-stackchan" && <a href="/build-packs?q=stack">Compare StackChan build packs</a>}
          </>
        }
      >
        <BuildLogs device={p.slug} />
        <Panel title="Specifications">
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
      <SectionHeading>Common questions</SectionHeading>
      <Questions items={p.faqs.map((f) => [f.question, f.answer])} />
      <Purchase boards={[p]} />
    </div>
  );
}
export function RepoPage({ s }: { s: Repo }) {
  const boards = products.filter((p) => s.compatibleHardware.includes(p.slug) || p.compatibleSoftware.includes(s.slug)),
    related = software.filter((r) => r !== s && r.category === s.category);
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
      <Breadcrumb parent={["/software", "Software"]}>{s.repo}</Breadcrumb>
      <small>
        {s.category} / {s.archived ? "Archived" : "GitHub"}
      </small>
      <PageHero art={sceneFor("/software/" + s.repo)} summary={s.description}>
        {s.repo}
      </PageHero>
      <SectionNav label="Related resources">
        <a href={s.url}>Source on GitHub</a>
        <a href={s.url + "#readme"}>Readme</a>
        {/^https?:\/\//.test(s.homepage) && (
          <a href={s.homepage}>Project site</a>
        )}
      </SectionNav>
      <VoiceDetails slug={s.slug} />
      {s.slug === "cpq--stm32" && (
        <figure className="my-5">
          <img
            src="/card-media/cpq--stm32.webp"
            alt="Live STM32 browser IDE with the Nucleo-C5A3ZG blink example open"
            width={1440}
            height={900}
            className="w-full rounded-xl"
          />
          <figcaption>
            Screenshot of the live IDE at cpq.github.io/stm32, with a generated Nucleo-C5A3ZG project open.
          </figcaption>
        </figure>
      )}
      {s.slug === "wrong-nebula--sculta" && <ScultaGuide />}
      {s.slug === "pollen-robotics--microduck_rl" && <BuildPack slug={s.slug} />}
      <DetailLayout
        aside={
          <Panel title="Repository snapshot">
            <small>Checked {s.verifiedDate}</small>
            <Specs
              rows={Object.entries({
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
        <Panel title={<>Using {s.repo.split("/")[1]}</>}>
          <p>{s.usage}</p>
          {s.compatibilityNote && <p>{s.compatibilityNote}</p>}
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
                          ? s.url + "#readme"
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
        <LearningCTA title="Build finder" href="/build-finder" art="projects">
          Explore experiments for the hardware you own.
        </LearningCTA>
        <LearningCTA
          title="Plan a build"
          href="/build-planner"
          art="manufacturing"
        >
          Choose hardware, list the parts and plan a first test.
        </LearningCTA>
      </DetailLayout>
      <Cards
        title="Compatible hardware and host workflows"
        items={boards.map(boardCard)}
      />
      <Cards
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
      <Purchase boards={boards} />
    </div>
  );
}
