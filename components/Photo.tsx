import sharp from "sharp";
import { thumbnailProps } from "@/lib/thumbnails";
import { isOwnerLogo } from "@/lib/cardMedia";
import type { ReactNode } from "react";

// Read the local file header during static generation only. Project photos
// keep their original aspect ratios, unlike the cropped directory tiles.
export async function Photo({
  src,
  alt,
  priority = false,
  caption,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  caption?: ReactNode;
}) {
  const { width, height } = await sharp("public" + src).metadata();
  const shape = isOwnerLogo(src)
    ? "logo"
    : src.startsWith("/products/") || src.startsWith("/platform-photos/")
      ? "reference"
      : height > width
        ? "portrait"
        : "landscape";
  const photo = (
    <img
      src={src}
      {...thumbnailProps(
        src,
        priority
          ? "(max-width: 760px) 90vw, 540px"
          : "(max-width: 840px) 90vw, 760px",
      )}
      alt={alt}
      style={shape === "reference" ? undefined : { aspectRatio: width + " / " + height }}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
    />
  );
  if (!priority) return photo;
  return (
    <figure className="lead-media" data-shape={shape}>
      <a href={src} aria-label={"Open full image · " + alt}>
        {photo}
        {shape === "landscape" && width >= 2 * height && (
          <span className="full-image-label">Open full image</span>
        )}
      </a>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
