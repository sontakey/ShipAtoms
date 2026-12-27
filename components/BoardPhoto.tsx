import { Scene } from "@/components/Scene";
import photos from "@/data/board-photos.json";
export function BoardPhoto({ name }: { name: string }) {
  if (!Object.hasOwn(photos, name)) return null;
  const photo = photos[name as keyof typeof photos];
  return (
    <figure style={{ marginBlock: "1rem" }}>
      <Scene variant="frame" art="platforms">
        <img
          loading="lazy"
          width={photo.width}
          height={photo.height}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center",
            borderRadius: "8px",
            margin: 0,
          }}
          src={"/platforms/" + photo.file + ".webp"}
          alt={name + " board"}
        />
      </Scene>
      <figcaption style={{ fontSize: "0.8rem", marginTop: 8 }}>
        <a href={photo.source} className="underline">
          {photo.title}
        </a>{" "}
        by {photo.author} ·{" "}
        <a href={photo.terms} className="underline">
          {photo.license}
        </a>{" "}
        · Background removed and resized for web
      </figcaption>
    </figure>
  );
}
