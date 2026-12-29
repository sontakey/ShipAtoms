import { thumbnailProps } from "@/lib/thumbnails";
import { MediaCredit } from "@/components/MediaCredit";
import { cardMedia } from "@/lib/cardMedia";
import refs from "@/data/physical-references.json";
export function media(slug: string, type: string) {
  const ref = refs[slug as keyof typeof refs];
  const art =
    /^(maniskill|gymnasium|isaaclab|unitree-rl-gym|microduck-rl)$/.test(slug)
      ? "simulation"
      : /^(robomimic|serl)$/.test(slug)
        ? "datasets"
        : /^(rlkit|rsl-rl|cleanrl|stable-baselines3)$/.test(slug)
          ? "models"
          : /Dataset/.test(type)
            ? "datasets"
            : /Simulator/.test(type)
              ? "simulation"
              : /model/.test(type)
                ? "models"
                : /Design|Manufacturing/.test(type)
                  ? "manufacturing"
                  : /framework/.test(type)
                    ? "learning"
                    : "control";
  return { ref, art };
}
export function ResourceMedia({
  slug,
  type,
  priority,
  name,
  href,
}: {
  slug: string;
  type: string;
  priority?: boolean;
  name: string;
  href: string;
}) {
  const { ref, art } = media(slug, type);
  const shared = cardMedia(href);
  const compatible =
    !ref && shared?.startsWith("/products/") && href.startsWith("/software/");
  const hardware = slug === "jetson-inference" ? refs.jetson.path : shared;
  const src =
    ref?.path || (compatible && hardware) || "/physical/" + art + ".webp";
  return (
    <div
      data-resource={slug}
      className="pa-media"
      data-artwork={ref || compatible ? "reference" : art}
    >
      <img
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        src={src}
        {...thumbnailProps(src)}
        alt={ref ? name + " hardware reference" : ""}
      />
      {compatible && <MediaCredit href={href} src={shared} />}
      {!ref && ["hopejr", "feetech-sts3215"].includes(slug) && (
        <small>Concept illustration</small>
      )}
      {ref && (
        <a
          href={ref.source}
          title={name + " hardware reference"}
          aria-label={"Hardware reference for " + name}
        >
          {slug === "raspberry-pi-5"
            ? "SimonWaldherr · CC BY 4.0"
            : ["esp32-s3-devkitc-1", "xiao-esp32s3-sense"].includes(slug)
              ? "Hardware reference"
              : "Official reference"}{" "}
          →
        </a>
      )}
    </div>
  );
}
