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
import Directory, { BenchCard } from "./BenchDirectory";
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
      <nav>
        <a href="/">Home</a> / {title}
      </nav>
      <h1>
        <Scene
          eager
          variant="banner"
          art={hardware ? "devices" : "featured-software"}
        >
          {title}
        </Scene>
      </h1>
      {hardware && (
        <>
          <a href="/showcase">Explore the 3D showcase</a> ·{" "}
        </>
      )}
      <a href="/catalog">Search the unified catalog</a>
      {hardware ? (
        <p>
          A curated catalog of {products.length} popular hackable boards and
          modules verified against published board records. Compare two to four
          products for vibe coding with hardware. This is a selection, not every
          SKU ever sold. Explore <a href="/software">software and firmware</a>.
        </p>
      ) : (
        <p>
          {software.length} GitHub repositories for{" "}
          <a href="/products">hardware products</a>, checked December 26, 2026.
          Includes host tools, libraries and firmware. Existing projects open in
          the project library.
        </p>
      )}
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
      <h2>{title}</h2>
      <div className="bc-grid">
        {items.map((item, position) => (
          <article key={item.href}>
            <BenchCard item={item} position={position} />
          </article>
        ))}
      </div>
    </section>
  ) : null;
}
function Links({ ids }: { ids: string[] }) {
  return (
    <section>
      <h2>Related projects</h2>
      <div className="pills">
        {projects
          .filter((p) => ids.includes(p.slug))
          .map((p) => (
            <a href={"/projects/" + p.slug} key={p.slug}>
              {p.repo}
            </a>
          ))}
      </div>
    </section>
  );
}
export function ProductPage({ p }: { p: Product }) {
  const model = exhibitIndex(p.slug),
    exhibit = exhibits[model];
  const path = productPath(p),
    src = p.image.path,
    im = p.image,
    platform = platforms.find((x) => x.slug === p.platformSlug);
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
              value: values(p)[i],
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
      <nav>
        <a href="/">Home</a> / <a href="/products">Products</a> / {p.name}
      </nav>
      <div
        className={
          p.collection === "microduck"
            ? "bc-hero duckArt"
            : exhibit
              ? "bc-hero sa-product"
              : "bc-hero"
        }
      >
        <div>
          <small>
            {platform ? (
              <a href={"/platforms/" + p.platformSlug}>{p.brand}</a>
            ) : (
              p.brand
            )}{" "}
            / {p.category}
          </small>
          <h1>{p.name}</h1>
          <p>{p.summary}</p>
          <div className="pills">
            {p.collection === "microduck" && (
              <a href="/microduck">Microduck in 3D</a>
            )}
            <a href={p.officialUrl}>
              {p.officialUrl.startsWith("https://shop.m5stack.com/")
                ? "M5Stack reference"
                : p.collection === "microduck"
                  ? "Robot reference"
                  : "Board reference"}
            </a>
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
          </div>
        </div>
        <figure>
          {exhibit ? (
            <Studio product={model} />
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
          <figcaption>
            <a
              href={p.collection === "microduck" ? "/microduck" : im.sourceUrl}
            >
              {im.author}
            </a>{" "}
            ·{" "}
            {im.licenseUrl ? (
              <a href={im.licenseUrl}>{im.license}</a>
            ) : (
              im.license
            )}{" "}
            {p.collection !== "microduck" && "· WebP conversion"}
          </figcaption>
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
          <div className="pills">
            <a href="/showcase">3D showcase</a>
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
          </div>
        </>
      )}
      {exhibit && (
        <div className="sa-starters">
          <h2>Starter builds</h2>
          <div className="pills">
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
          </div>
        </div>
      )}
      {p.collection === "microduck" ? (
        p.slug === "pollen-robotics-microduck" && (
          <div className="pills">
            <a href="https://store.pollen-robotics.com/collections/microduck">
              Pollen Robotics store · $399 introductory price
            </a>
          </div>
        )
      ) : (
        <Purchase boards={[p]} />
      )}
      <h2>Specifications</h2>
      <p>
        {p.referenceNote ||
          "Check the model and PCB revision against the linked documentation before wiring."}
      </p>
      <table>
        <tbody>
          {Object.values(specs).map(
            (k, i) =>
              values(p)[i] !== "Unverified" && (
                <tr key={k}>
                  <th>{k}</th>
                  <td>{values(p)[i]}</td>
                </tr>
              ),
          )}
        </tbody>
      </table>
      <h2>Vibe coding notes</h2>
      <p>{p.vibeCodingNotes}</p>
      <p>{p.knownGotchas}</p>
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
      <h2>Common questions</h2>
      {p.faqs.map((f) => (
        <details key={f.question}>
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
export function RepoPage({ s }: { s: Repo }) {
  const boards = products.filter((p) => s.compatibleHardware.includes(p.slug)),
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
      <nav>
        <a href="/">Home</a> / <a href="/software">Software</a> / {s.repo}
      </nav>
      <small>
        {s.category} / {s.archived ? "Archived" : "GitHub"}
      </small>
      <h1>
        <Scene eager variant="banner" art={sceneFor("/software/" + s.repo)}>
          {s.repo}
        </Scene>
      </h1>
      <p>{s.description}</p>
      <div className="pills">
        <a href={s.url}>Source on GitHub</a>
        <a href={s.url + "#readme"}>Readme</a>
        {/^https?:\/\//.test(s.homepage) && (
          <a href={s.homepage}>Project site</a>
        )}
      </div>
      <h2>Repository snapshot</h2>
      <small>Checked {s.verifiedDate}</small>
      <table>
        <tbody>
          {Object.entries({
            Stars: s.stars,
            Forks: s.forks ?? "Unverified",
            Language: s.language,
            License: s.license,
            "Last push": s.pushedAt.slice(0, 10) || "Unverified",
            Topics: s.topics.join(", ") || "None listed",
          }).map(([k, v]) => (
            <tr key={k}>
              <th>{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Using {s.repo.split("/")[1]}</h2>
      <p>{s.usage}</p>
      {s.compatibilityNote && <p>{s.compatibilityNote}</p>}
      {s.guideSections.length > 0 && (
        <>
          <h3>Upstream documentation</h3>
          <div className="pills">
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
          </div>
        </>
      )}
      <Cards
        title="Compatible hardware and host workflows"
        items={boards.map(boardCard)}
      />
      <Purchase compact boards={boards} />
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
    </div>
  );
}
