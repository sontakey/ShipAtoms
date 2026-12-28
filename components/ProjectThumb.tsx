import { cardMedia } from "@/lib/cardMedia";
import { MediaCredit } from "./MediaCredit";

export function ProjectThumb({
  href,
  fallback,
}: {
  href: string;
  fallback?: string;
}) {
  const src = cardMedia(href) || fallback;
  if (!src) return null;
  return (
    <span className="project-thumb">
      <img
        src={src}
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
