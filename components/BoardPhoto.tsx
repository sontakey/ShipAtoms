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
              <summary>
                <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
                  <path d="M3 7h4l2-3h6l2 3h4v13H3z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Photo credit
              </summary>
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
    <figure className="board-licensed">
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
      <figcaption>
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
