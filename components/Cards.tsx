import { isOwnerLogo } from "@/lib/cardMedia";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { cardThumbnailProps } from "@/lib/thumbnails";
import { MediaCredit } from "@/components/MediaCredit";
import { CardTitle, PreviewLabel } from "./LibraryKit";
import { illustrationFor, foreground } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import { Logo } from "@/components/Logo";
import { Arrow } from "@/components/Arrow";
import type { Card } from "@/lib/catalog";
export function Cards({
  items,
  priorityRow = false,
}: {
  items: Card[];
  priorityRow?: boolean;
}) {
  return (
    <div className="cards">
      {items.map((c, i) => {
        // The three equal-size previews can each win LCP on a wide screen.
        const priority = priorityRow && i < 3;
        const preview = foreground(c.img);
        return (
          <a className="card" href={c.href} key={c.href}>
            <div className={"media " + (c.og ? "preview" : "")}>
              {!preview && (
                <Scene
                  variant="backdrop"
                  art={illustrationFor(
                    i + (c.tag === "charts" ? 2 : c.tag === "guides" ? 4 : 0),
                  )}
                  eager={priority}
                />
              )}
              {!preview && <PreviewLabel text={c.previewLabel} />}
              {preview && (
                <img
                  width={460}
                  height={250}
                  loading={priority ? "eager" : "lazy"}
                  fetchPriority={priority ? "high" : undefined}
                  src={c.img}
                  data-logo={isOwnerLogo(c.img) || undefined}
                  {...cardThumbnailProps(c.img)}
                  alt={c.name + " preview"}
                />
              )}
              {c.atom && <small className="ready">◆ Atom-Ready</small>}
            </div>
            <div className="caption">
              <MediaCredit href={c.href} src={c.img} />
              <div className="row">
                <small>
                  {c.logo && <Logo className="logo" name={c.logo} />}
                  {c.tag}
                </small>
                {c.stars !== undefined && (
                  <small>
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      fill="none"
                      aria-label="Stars"
                      role="img"
                    >
                      <path d="m12 2 3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z" />
                    </svg>{" "}
                    {c.stars.toLocaleString("en-US")}
                  </small>
                )}
              </div>
              {c.repoLabel && <div className="repoLabel">{c.repoLabel}</div>}
              <h3>
                <CardTitle>{c.name}</CardTitle>
                <span>
                  <Arrow />
                </span>
              </h3>
              <p>{c.summary}</p>
              <FreshnessBadge href={c.href} />
              {c.license && <small className="lic">{c.license}</small>}
            </div>
          </a>
        );
      })}
    </div>
  );
}
