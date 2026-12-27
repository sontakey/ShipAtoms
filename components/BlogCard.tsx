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
      <Scene
        variant="frame"
        eager={priority}
        art={p.topic === "Fab" ? "blog-alt" : "blog"}
      >
        <picture className="plate">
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
            fetchPriority={priority ? "high" : "low"}
            loading={priority ? "eager" : "lazy"}
          />
        </picture>
      </Scene>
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
