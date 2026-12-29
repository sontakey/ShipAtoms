import media from "@/data/wearable-media.json";
import styles from "./WearableMedia.module.css";

type Entry = (typeof media)[keyof typeof media];
const references: Record<string, Entry> = media;

export function WearableMark({ repo }: { repo: string }) {
  const { logo, logoType } = references[repo];
  const label = logoType + " · " + repo.split("/")[3];

  return logo ? (
    <img
      className={styles.mark}
      src={logo}
      alt={label}
      title={label}
      loading="lazy"
    />
  ) : null;
}

export function WearableOwner({ repo }: { repo: string }) {
  return references[repo].logoType === "GitHub owner avatar" ? (
    <small className={styles.owner}>by {repo.split("/")[3]}</small>
  ) : null;
}

export function WearableMedia({
  repo,
  priority = false,
}: {
  repo: string;
  priority?: boolean;
}) {
  const item = references[repo];
  const { name, image, imageType, source, credit } = item;
  if (priority && !image) return null;
  return (
    <figure className={styles.media}>
      <div
        className={styles.stage}
        data-layout={imageType === "Board layout" ? "wide" : undefined}
        style={{
          backgroundImage: "backdrop" in item ? item.backdrop : undefined,
        }}
      >
        {image ? (
          <img
            src={image}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            alt={name + " · " + imageType}
          />
        ) : (
          <span>Firmware only · No project image</span>
        )}
      </div>
      <figcaption>
        {source && <a href={source}>{imageType}</a>} {source && " · "}
        {credit}
      </figcaption>
    </figure>
  );
}
