import { catalog } from "@/lib/member-server";
import { cardMedia, repositoryPhoto } from "@/lib/cardMedia";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { starterPosters, starterPresets } from "@/lib/pcb-art-studio/design";
import { encodeDesign } from "@/lib/pcb-art-studio/share";
import { originals } from "@/lib/pcb-art-studio/originals";
import wearables from "@/data/wearable-media.json";
import shares from "@/data/share-images.json";
const presets = starterPresets.map(encodeDesign);
export function BoardCard({ code, name }: { code: string; name: string }) {
  const i = presets.indexOf(code);
  const path = "/tools/pcb-art-studio/s/" + code;
  const title =
    name === "PCB design"
      ? (originals.find((o) => o.starter === i)?.name ?? name)
      : name;
  return (
    <div className="memberCard">
      <a href={path}>
        <div className="boardImage">
          <img
            alt=""
            loading="lazy"
            src={
              i >= 0
                ? "/pcb-art/cards/" + starterPosters[i] + "-small.webp"
                : "/api/pcb-art-og?code=" + encodeURIComponent(code)
            }
          />
        </div>
        <strong>{title}</strong>
      </a>
      <div className="cardActions">
        <button data-kind="copy" value={path}>
          Copy link
        </button>
        <button data-kind="delete" value={code}>
          Delete
        </button>
      </div>
    </div>
  );
}
export function ProjectCard({
  slug,
  saved = false,
}: {
  slug: string;
  saved?: boolean;
}) {
  const p = catalog.get(slug);
  const remove = saved && (
    <button data-kind="remove" value={slug}>
      Remove
    </button>
  );
  if (!p) return <div>Project no longer listed. {remove}</div>;
  const wearable =
    wearables[("https://github.com/" + p.repo) as keyof typeof wearables];
  const image =
    wearable?.image ||
    cardMedia(p.href) ||
    repositoryPhoto(p.repo) ||
    shares[p.href as keyof typeof shares];
  const src = image || ownerAvatar(p.repo.split("/")[0]);
  return (
    <div className="memberCard">
      <a href={p.href}>
        <div className="projectImage">
          <img loading="lazy" src={src} alt="" />
          {!image && <small>Creator</small>}
          {src.startsWith("/products/") && <small>Compatible hardware</small>}
        </div>
        <strong>{p.name}</strong>
      </a>
      <div className="cardActions">
        <small>{p.tag}</small>
        {remove}
      </div>
    </div>
  );
}
