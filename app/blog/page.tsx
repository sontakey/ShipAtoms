import { Scene } from "@/components/Scene";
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
        <div className="eyebrow">
          ShipAtoms / Blog <a href="/blog/rss.xml">RSS feed</a>
        </div>
        <h1><Scene eager variant="banner" art="featured-blog">Field notes</Scene></h1>
        <p>Vibe manufacturing, from a first circuit to a part that fits.</p>
      </div>
      <BlogFilter topics={posts.map((p) => p.topic)}>
        {posts.map((p, i) => (
          <BlogCard key={p.id} p={p} priority={!i} />
        ))}
      </BlogFilter>
      <section className="related" id="downloads">
        <h2 id="workshop-files">Workshop downloads</h2>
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
      </section>
    </>
  );
}
