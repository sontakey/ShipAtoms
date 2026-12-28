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

// The source diagram labels reach the top and bottom edges. The card
// variants extend its side margins so that no annotations are clipped.
export function cardThumbnailProps(src: string, sizes?: string) {
  if (src === "/projects/78--xiaozhi-esp32.webp") {
    return {
      srcSet: "/thumbs/xiaozhi-diagram-400.webp 400w, /thumbs/xiaozhi-diagram-760.webp 760w",
      sizes: sizes ?? "(max-width: 640px) 90vw, 360px",
    };
  }
  const image = thumbnails[src as keyof typeof thumbnails];
  // Only crop near-frame artwork. Keep wide marks and tall diagrams intact.
  const ratio = image ? image.width / image.height : 0;
  return {
    ...thumbnailProps(src, sizes),
    "data-cover": ratio >= 1.76 && ratio <= 1.86 ? true : undefined,
  };
}
