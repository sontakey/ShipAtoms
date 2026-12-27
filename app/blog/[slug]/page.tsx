import { Scene } from "@/components/Scene";
import {Connections} from "@/components/Connections"
import { Photo } from "@/components/Photo";
import { Logo } from "@/components/Logo";
import { base, pageInfo } from "@/lib";
import { posts, byline, date, linkPattern, rows, type Post } from "@/lib/blog";
import { downloads } from "@/lib/blog/downloads";
import { notFound } from "next/navigation";
import { Schema } from "@/components/Schema";
import { BlogCard } from "@/components/BlogCard";
import { Arrow } from "@/components/Arrow";
import Subscribe from "@/components/Subscribe";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}
async function article(params: Props["params"]) {
  const { slug } = await params;
  return posts.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const p = await article(params);
  const info = pageInfo(p.href);
  const images = [{ url: base + p.hero, width: 1200, height: 630, alt: p.alt }];
  return {
    ...info,
    title: p.title,
    alternates: {
      ...info.alternates,
      types: { "text/markdown": p.md, "application/rss+xml": "/blog/rss.xml" },
    },
    openGraph: {
      ...info.openGraph,
      type: "article",
      publishedTime: date,
      modifiedTime: date,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: p.title,
      description: p.description,
      images,
    },
  };
}
function inline(text: string) {
  const chunks = text.split(linkPattern);
  return chunks.map((s, i) =>
    i % 3 === 0 ? (
      s
    ) : i % 3 === 1 ? (
      <a key={i} href={chunks[i + 1]}>
        {s}
      </a>
    ) : null,
  );
}
function Block({ text, post, id }: { text: string; post: Post; id: string }) {
  if (text.startsWith("~~~"))
    return (
      <pre>
        <code>{text.slice(4, -4)}</code>
      </pre>
    );
  if (text.startsWith("> "))
    return <blockquote>{inline(text.slice(2))}</blockquote>;
  if (text.startsWith("? "))
    return post.faq.map((q) => (
      <div key={q.name}>
        <h3>{q.name}</h3>
        <p>{q.answer}</p>
      </div>
    ));
  if (text.startsWith("|")) {
    const [head, ...body] = rows(text);
    return (
      <div
        className="tablewrap"
        tabIndex={0}
        role="region"
        aria-label={head.join(", ")}
      >
        <table id={id}>
          <thead>
            <tr>
              {head.map((cell, i) => (
                <th key={i} scope="col">
                  {inline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, j) => (
              <tr key={j}>
                {row.map((cell, i) =>
                  i ? (
                    <td key={i}>
                      <span aria-hidden="true" className="cell-name">
                        {head[i]}
                      </span>
                      {inline(cell)}
                    </td>
                  ) : (
                    <th key={i} scope="row">
                      {inline(cell)}
                    </th>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <p>{inline(text)}</p>;
}
function Evidence({ p }: { p: Post }) {
  const { photo } = p;
  return (
    <figure className="journal-photo">
      <Photo src={photo.src} alt={p.caption} />
      <figcaption>
        {photo.logo && <Logo name={photo.logo} />}
        <span>
          {p.caption}. <a href={photo.url}>{photo.source}</a> · {photo.kind}
        </span>
      </figcaption>
    </figure>
  );
}
function References({ p }: { p: Post }) {
  if (!p.entities.length) return null;
  return (
    <section aria-labelledby="tools-and-sources">
      <h2 id="tools-and-sources">Tools and sources</h2>
      <dl className="journal-sources">
        {p.entities.map((item) => (
          <div key={item.id} id={"entity-" + item.id}>
            <dt>
              <span>{item.category}</span>
              <a href={item.officialUrl}>{item.name}</a>
            </dt>
            <dd>
              {item.role}
              <div>
                {item.repositoryUrl &&
                  item.repositoryUrl !== item.officialUrl && (
                    <a
                      href={item.repositoryUrl}
                      aria-label={item.name + " repository"}
                    >
                      Repository
                    </a>
                  )}
                {item.projectSlug && (
                  <a
                    href={"/projects/" + item.projectSlug}
                    aria-label={item.name + " project on ShipAtoms"}
                  >
                    Project on ShipAtoms
                  </a>
                )}
              </div>
            </dd>
          </div>
        ))}
      </dl>
      <a href="/blog/downloads/article-entities.json" download>
        Download sources by article (JSON)
      </a>
    </section>
  );
}
export default async function Page({ params }: Props) {
  const p = await article(params);
  const url = base + p.href;
  const d = downloads.find((item) => item.key === p.asset)!;
  const org = {
    "@id": base + "/#org",
    "@type": "Organization",
    name: byline,
    url: base,
  };
  const schema = {
    "@type": "BlogPosting",
    "@id": url + "#post",
    headline: p.title,
    description: p.description,
    mainEntityOfPage: url,
    url,
    image: base + p.hero,
    datePublished: date,
    dateModified: date,
    author: org,
    publisher: org,
    articleSection: p.topic,
    inLanguage: "en",
  };
  const faq = {
    "@type": "FAQPage",
    mainEntity: p.faq.map((q) => ({
      "@type": "Question",
      name: q.name,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
  const toc = (
    <ol>
      {p.blocks.map(({ id, title }) => (
        <li key={id}>
          <a href={"#" + id}>{title}</a>
        </li>
      ))}
      {p.entities.length > 0 && (
        <li>
          <a href="#tools-and-sources">Tools and sources</a>
        </li>
      )}
    </ol>
  );
  return (
    <>
      <Schema path={p.href} objects={[schema, faq]} />
      <article>
        <div className="journal-lead">
          <div>
            <div className="eyebrow">
              <a href="/blog">Field notes</a> / {p.topic}
            </div>
            <h1>{p.title}</h1>
            <p>{p.intro}</p>
            <div className="journal-byline">
              <a href="/about">{byline}</a> ·{" "}
              <time dateTime={date}>
                {new Intl.DateTimeFormat("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "UTC",
                }).format(new Date(date))}
              </time>{" "}
              · <a href={p.md}>Markdown ↓</a>
            </div>
          </div>
          <Scene variant="frame" eager art="featured-blog"><picture className="plate">
            <source
              type="image/avif"
              media="(max-width: 880px)"
              srcSet={p.hero.replace(".webp", ".avif")}
            />
            <img
              src={p.hero}
              srcSet={[480, 800, 1200]
                .map(
                  (w) =>
                    (w === 1200
                      ? p.hero
                      : p.hero.replace(".webp", "-" + w + ".webp")) +
                    " " +
                    w +
                    "w",
                )
                .join(",")}
              sizes="(max-width: 680px) 90vw, (max-width: 1020px) 70vw, 640px"
              alt={p.alt}
              width="1200"
              height="630"
              fetchPriority="high"
            />
          </picture></Scene>
        </div>
        <div className="journal-body">
          <aside className="journal-rail">
            <div className="eyebrow">On this page</div>
            {toc}
          </aside>
          <div className="journal-copy">
            <details className="journal-mobile">
              <summary>On this page</summary>
              {toc}
            </details>
            <section className="key" id="key-facts">
              <h2 id="facts">Key facts</h2>
              {p.facts.map((f) => (
                <p key={f}>{inline(f)}</p>
              ))}
            </section>
            {p.blocks.map(({ title, id, parts }, i) => (
              <section key={id} id={id + "-section"}>
                <h2 id={id}>{title}</h2>
                {parts.map((text, j) => (
                  <Block key={j} id={id + "-table-" + j} text={text} post={p} />
                ))}
                {i === 0 && <Evidence p={p} />}
                {i === 1 && (
                  <div className="journal-download">
                    <span className="eyebrow">Bench file / {d.format}</span>
                    <a
                      href={d.href}
                      download
                      data-blog-event={
                        d.format === "MD"
                          ? "checklist_download"
                          : "catalog_download"
                      }
                    >
                      {d.name} ↓
                    </a>
                  </div>
                )}
              </section>
            ))}
            <References p={p} />
            {p.workedExample && (
              <p>
                For a worked example, inspect the{" "}
                <a href={"/projects/" + p.workedExample}>
                  ESP32 weather display
                </a>{" "}
                and{" "}
                <a href="/esp32-build-planner?repo=lmarzen%2Fesp32-weather-epd">
                  check its parts and files in the free build planner
                </a>
                .
              </p>
            )}
            <a
              className="btn primary"
              href={p.cta}
              data-blog-event="blog_cta_click"
            >
              {p.label} <Arrow />
            </a>
            <Subscribe
              topic={
                (
                  {
                    Board: "board design",
                    Body: "enclosure",
                    Fab: "manufacturing",
                  } as Record<string, string>
                )[p.topic]
              }
              active={process.env.SUBSCRIBE_WEBHOOK_URL?.startsWith("https://")}
            />
          </div>
        </div>
      </article><Connections href={"/blog/"+p.slug}/>
      <section className="journal-related" id="related">
        <h2 id="further-reading">Related field notes</h2>
        <div className="journal-grid">
          {p.related.map((id) => (
            <BlogCard key={id} p={posts.find((q) => q.id === id)!} />
          ))}
        </div>
      </section>
    </>
  );
}
