import sharp from "sharp";
import thumbnails from "@/data/thumbnails.json";

// Read the local file header during static generation only. Project photos
// keep their original aspect ratios, unlike the cropped directory tiles.
export async function Photo({
  src,
  alt,
  priority = false,
}: {
  src: string;
  alt: string;
  priority?: boolean;
}) {
  const { width, height } = await sharp("public" + src).metadata();
  const thumb = thumbnails[src as keyof typeof thumbnails];
  return (
    <img
      src={src}
      srcSet={thumb ? "/thumbs/" + thumb + ".webp 400w, " + src + " " + width + "w" : undefined}
      sizes={thumb ? "(max-width: 440px) 90vw, 100vw" : undefined}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
