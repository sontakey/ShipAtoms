import { MerchantLink } from "@/components/MerchantLink";
import { Download } from "@/components/Download";
import { pageDates } from "@/lib/pageDates";
import { pillars } from "@/lib/pillars";
import { PillarHero, PillarDiagram, PillarClusterDirectory, RelatedPillars } from "@/components/Pillar";
import { ReadingLayout, ReadingLinks, CodeBlock } from "@/components/ReadingKit";
import { Table } from "@/components/Table";
import { learningLinks } from "@/lib/reading";
import { Breadcrumb, DetailIntro } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import ShareBar from "@/components/ShareBar";
import { SectionHeading } from "@/components/LibraryKit";
import { Scene } from "@/components/Scene";
import { Connections } from "@/components/Connections";
import { Photo } from "@/components/Photo";
import { Logo } from "@/components/Logo";
import { base, pageInfo } from "@/lib";
import { posts, byline, linkPattern, rows, type Post } from "@/lib/blog";
import { downloads } from "@/lib/blog/downloads";
import { notFound } from "next/navigation";
import { Schema } from "@/components/Schema";
import { BlogCard } from "@/components/BlogCard";
import { Arrow } from "@/components/Arrow";
import Subscribe from "@/components/Subscribe";
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const formatDate = (date: string) => dateFormat.format(new Date(date));
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}
async function article(params: Props["params"]) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug) ?? notFound();
  return { ...post, modified: pageDates(post.href)!.modifiedTime };
}
export async function generateMetadata({ params }: Props) {
  const p = await article(params);
  const info = pageInfo(p.href);
  const images = [{ url: base + p.hero, alt: "ShipAtoms voxel illustration" }];
  return {
    ...info,
    alternates: {
      ...info.alternates,
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
    openGraph: {
      ...info.openGraph,
      type: "article",
      publishedTime: p.published,
      modifiedTime: p.modified,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: p.title,
      description: info.description,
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
      /^\/(blog\/(markdown|downloads)|api\/context)\//.test(chunks[i+1]) ?
      <Download key={i} url={chunks[i+1]}>{s}</Download> :
      <a key={i} href={chunks[i + 1]}>
        {s}
      </a>
    ) : null,
  );
}
function Block({ text, post, id }: { text: string; post: Post; id: string }) {
  if (/^1\. .+(?:\n\d+\. .+)+$/.test(text))
    return <ol>{text.split("\n").map(line => <li key={line}>{inline(line.replace(/^\d+\. /, ""))}</li>)}</ol>;
  if (text.startsWith("~~~"))
    return (
      <CodeBlock text={text.slice(4, -4)} />
    );
  if (text.startsWith("> "))
    return <blockquote>{inline(text.slice(2))}</blockquote>;
  if (text.startsWith("? "))
    return post.faq.map((q) => (
      <div key={q.name}>
        <h3>{q.name}</h3>
        <p>{inline(q.answer)}</p>
      </div>
    ));
  if (text.startsWith("|")) {
    const [head, ...body] = rows(text);
    return (
      <Table id={id} headers={head} rows={body} stackOnMobile renderCell={inline} />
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
      <SectionHeading id="tools-and-sources">Tools and sources</SectionHeading>
      <dl className="journal-sources">
        {p.entities.map((item) => (
          <div key={item.id} id={"entity-" + item.id}>
            <dt>
              <span>{item.category}</span>
              <MerchantLink href={item.officialUrl} name={item.name} placement="inline">{item.name}</MerchantLink>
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
      <Download url="/blog/downloads/article-entities.json">
        Download sources by article (JSON)
      </Download>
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
    datePublished: p.published,
    dateModified: p.modified,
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
      acceptedAnswer: { "@type": "Answer", text: q.answer.replace(linkPattern, "$1") },
    })),
  };
  const links = learningLinks(p.href);
  const pillar = pillars.find(item => item.href === p.href);
  const toc = [
    ["facts", "Key facts"],
    ...(pillar ? [["build-diagram", "How it works"]] : []),
    ...p.blocks.map(({id,title}) => [id,title]),
    ...(p.entities.length ? [["tools-and-sources","Tools and sources"]] : []),
    ...(links.length ? [["practice","Try it yourself"]] : []),
    ...(pillar ? [["workbench", "Resources"], ["other-guides", "Related guides"]] : []),
  ];
  return (
    <>
      <Schema path={p.href} objects={[schema, faq]} />
      <article>
        <div className="journal-lead">
          <DetailIntro
            title={p.title}
            summary={p.intro}
            context={
              <Breadcrumb parent={["/blog", "Blog"]}>{p.topic}</Breadcrumb>
            }
          >
            <div className="journal-byline">
              <a href="/about">{byline}</a> ·{" "}
              <time dateTime={p.published}>{formatDate(p.published)}</time>{" "}
              {p.modified !== p.published && (
                <>· Updated <time dateTime={p.modified}>{formatDate(p.modified)}</time>{" "}</>
              )}
              · <Download url={p.md}>Markdown ↓</Download>
            </div>
          </DetailIntro>
          <Scene variant="frame" eager art={pillar?.heroArt ?? p.art} />
        </div>
        <ReadingLayout items={toc} journal pillar={!!pillar}>
            {pillar && <PillarHero pillar={pillar} />}
            <section className="key" id={pillar ? undefined : "key-facts"}>
              {!pillar && <h2 id="facts">Key facts</h2>}
              {p.facts.map((f) => (
                <p key={f}>{inline(f)}</p>
              ))}
            </section>
            {pillar && <PillarDiagram pillar={pillar} />}
            {p.blocks.map(({ title, id, parts }, i) => (
              <section key={id} id={id + "-section"}>
                <SectionHeading id={id}>{title}</SectionHeading>
                {parts.map((text, j) => (
                  <Block key={j} id={id + "-table-" + j} text={text} post={p} />
                ))}
                {i === 0 && <Evidence p={p} />}
                {i === 1 && (
                  <div className="journal-download">
                    <span className="eyebrow">Bench file / {d.format}</span>
                    <Download
                      url={d.href}
                      event={
                        d.format === "MD"
                          ? "checklist_download"
                          : "catalog_download"
                      }
                    >
                      {d.name} ↓
                    </Download>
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
            <ReadingLinks id="practice" title="Try it yourself" items={links} compact />
            <ActionLink
              primary
              href={p.cta}
              data-blog-event="blog_cta_click"
            >
              {p.label} <Arrow />
            </ActionLink>
            {pillar && (
              <>
                <PillarClusterDirectory pillar={pillar} />
                <RelatedPillars current={p.href} />
              </>
            )}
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
              source="article"
            />
        </ReadingLayout>
      <ShareBar title={p.title} /></article>
      <Connections href={"/blog/" + p.slug} />
      <section className="journal-related" id="related">
        <SectionHeading id="further-reading">Related field notes</SectionHeading>
        <div className="journal-grid">
          {p.related.map((id) => (
            <BlogCard key={id} p={posts.find((q) => q.id === id)!} />
          ))}
        </div>
      </section>
    </>
  );
}
