import sharp from "sharp";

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
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
    />
  );
}
