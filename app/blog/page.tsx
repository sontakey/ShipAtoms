import { Breadcrumb, SectionNav, PageHero, LinkSection } from "@/components/PageKit";
import { base, pageInfo } from "@/lib";
import { posts } from "@/lib/blog";
import { downloads } from "@/lib/blog/downloads";
import { Schema } from "@/components/Schema";
import BlogFilter from "@/components/BlogFilter";
import { BlogCard } from "@/components/BlogCard";
const info = pageInfo("/blog");
export const metadata = {
  ...info,
  alternates: {
    ...info.alternates,
    types: { "application/rss+xml": "/blog/rss.xml" },
  },
};
export default function Blog() {
  return (
    <>
      <Schema
        path="/blog"
        objects={[
          {
            "@type": "Blog",
            name: info.title,
            url: base + "/blog",
            blogPost: posts.map((p) => ({
              "@type": "BlogPosting",
              "@id": base + p.href + "#post",
              url: base + p.href,
              headline: p.title,
            })),
          },
        ]}
      />
      <div className="journal-head">
        <Breadcrumb>Blog</Breadcrumb>
        <PageHero
          art="featured-blog"
          summary={
            <> Vibe manufacturing, from a first circuit to a part that fits. </>
          }
        >
          Hardware field guides
        </PageHero><SectionNav label="Blog resources"><a href="/blog/rss.xml">RSS feed</a><a href="/compare/ai-schematic-generators">Compare AI schematic generators</a></SectionNav>
      </div>
      <BlogFilter topics={posts.map((p) => p.topic)}>
        {posts.map((p, i) => (
          <BlogCard key={p.id} p={p} priority={!i} />
        ))}
      </BlogFilter>
      <LinkSection
        id="downloads"
        headingId="workshop-files"
        title="Workshop downloads"
      >
        <p>
          Keep a copy with your design files. Catalog downloads include the
          counting method and snapshot date.
        </p>
        {downloads.map((d) => (
          <a
            key={d.file}
            href={d.href}
            download
            data-blog-event={
              d.format === "MD" ? "checklist_download" : "catalog_download"
            }
          >
            {d.name} <span>{d.format} ↓</span>
          </a>
        ))}
      </LinkSection>
    </>
  );
}
