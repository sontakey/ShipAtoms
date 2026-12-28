import { products } from "@/lib/bench";
import { Scene } from "@/components/Scene";
import photos from "@/data/board-photos.json";
export function BoardPhoto({ name }: { name: string }) {
  if (!Object.hasOwn(photos, name)) {
    const board = products.find((p) => p.name === name);
    if (!board) throw new Error("Missing catalog photo for " + name);
    const { image } = board;
    return (
      <figure className="board-reference">
        <img
          loading="lazy"
          width={image.width}
          height={image.height}
          src={image.path}
          alt={image.alt}
        />
        <figcaption>
          {image.license === "Reuse terms unspecified" ? (
            <details>
              <summary>Photo credit</summary>
              <a href={image.sourceUrl}>{image.author}</a> · {image.license}
            </details>
          ) : (
            <>
              <a href={image.sourceUrl}>{image.author}</a> · {image.license}
            </>
          )}
        </figcaption>
      </figure>
    );
  }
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
