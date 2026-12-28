import thumbnails from "@/data/thumbnails.json";

// Small card surfaces use a 400px derivative. Preserve the source on high-DPI screens.
export function thumbnailSet(src: string) {
  const hash = thumbnails[src as keyof typeof thumbnails];
  return hash ? "/thumbs/" + hash + ".webp 1x, " + src + " 2x" : undefined;
}
