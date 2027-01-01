import { SaveGrid } from "@/components/Workbench";
import { SaveCard } from "@/components/Bookmark";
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
    <SaveGrid className="cards">
      {items.map((c, i) => {
        // The three equal-size previews can each win LCP on a wide screen.
        const priority = priorityRow && i < 3;
        const preview = foreground(c.img);
        return (
          <SaveCard key={c.href} path={c.href} name={c.name}>
            <a className="card" href={c.href}>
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
                      {c.stars.toLocaleString("en-US")}{" "}
                      {c.stars === 1 ? "star" : "stars"}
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
                <div className="card-footer">
                  <FreshnessBadge href={c.href} />
                  {c.license && <small className="lic">{c.license}</small>}
                </div>
              </div>
            </a>
          </SaveCard>
        );
      })}
    </SaveGrid>
  );
}
