import { thumbnailSet } from "@/lib/thumbnails";
import { Scene } from "./Scene";
import { cardMedia } from "@/lib/cardMedia";
import { MediaCredit } from "./MediaCredit";

export function ProjectThumb({
  href,
  fallback,
  illustration,
}: {
  href: string;
  fallback?: string;
  illustration?: string;
}) {
  const src = cardMedia(href) || fallback;
  if (!src) {
    if (!illustration) return null;
    // Processing is known even when the project has no published photograph.
    const scenes: Record<string, string> = {
      "On device": "featured-projects",
      "Local server": "featured-software",
      Cloud: "research",
      Hybrid: "featured-hero",
      Configurable: "software",
    };
    return (
      <span className="project-thumb project-concept">
        <Scene variant="backdrop" art={scenes[illustration] || "research"} />
        <span>{illustration}</span>
      </span>
    );
  }
  return (
    <span className="project-thumb">
      <img
        src={src}
        srcSet={thumbnailSet(src)}
        loading="lazy"
        decoding="async"
        width="260"
        height="144"
        alt=""
      />
      <MediaCredit href={href} src={src} />
    </span>
  );
}
