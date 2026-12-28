import thumbnails from "@/data/thumbnails.json";

// Size contain-fit artwork by its painted width, not the width of the frame.
export function thumbnailProps(
  src: string,
  sizes = "(max-width: 640px) 82vw, 360px",
) {
  const image = thumbnails[src as keyof typeof thumbnails];
  if (!image) return {};
  const { hash, width, height, small } = image;
  return {
    srcSet: `/thumbs/${hash}.webp ${small}w, ${src} ${width}w`,
    sizes: src.startsWith("/ai-categories/")
      ? `(max-width: 650px) ${Math.ceil((118 * width) / height)}px, ${Math.ceil((144 * width) / height)}px`
      : sizes,
  };
}
