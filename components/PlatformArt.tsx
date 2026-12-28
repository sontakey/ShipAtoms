import photos from "@/data/platform-photos.json";
import type { Platform } from "@/lib/platforms";
import styles from "./PlatformShelf.module.css";

export function PlatformArt({
  platform,
  eager = false,
}: {
  platform: Platform;
  eager?: boolean;
}) {
  const photo = photos[platform.slug as keyof typeof photos];
  return (
    <span className={styles.stage} data-platform={platform.slug}>
      <img
        src={photo.path}
        alt={"Official hardware reference: " + photo.alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? "eager" : "lazy"}
      />
    </span>
  );
}
