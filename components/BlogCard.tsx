import { Scene } from "@/components/Scene";
import type { Post } from "@/lib/blog";
import { Arrow } from "./Arrow";
export function BlogCard({
  p,
  priority = false,
}: {
  p: Post;
  priority?: boolean;
}) {
  return (
    <a className="journal-card" href={p.href} data-blog-event="blog_cta_click">
      <Scene variant="frame" eager={priority} art={p.art} />
      <div>
        <span className="eyebrow">
          {p.topic} <Arrow />
        </span>
        <h2 id={"read-" + p.slug}>{p.title}</h2>
        <p>{p.description}</p>
      </div>
    </a>
  );
}
