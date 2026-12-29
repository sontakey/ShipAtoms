import { cardThumbnailProps } from "@/lib/thumbnails";
import { Scene } from "./Scene";
import { cardMedia, isOwnerLogo } from "@/lib/cardMedia";
import { MediaCredit } from "./MediaCredit";

export function ProjectThumb({
  href,
  fallback,
  illustration,
  priority = false,
}: {
  href: string;
  fallback?: string;
  illustration?: string;
  priority?: boolean;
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
        data-logo={isOwnerLogo(src) || undefined}
        {...cardThumbnailProps(src, illustration ? undefined : "210px")}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        width="260"
        height="144"
        alt=""
      />
      <MediaCredit href={href} src={src} />
    </span>
  );
}
