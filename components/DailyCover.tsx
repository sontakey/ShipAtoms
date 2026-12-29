import { repositoryPhoto } from "@/lib/cardMedia";
import { Scene } from "./Scene";
import { Arrow } from "./Arrow";
import { readableDay, type PickPreview } from "@/lib/daily";
import "./daily-cover.css";
export function DailyArt({
  item,
  lead = false,
}: {
  item: PickPreview;
  lead?: boolean;
}) {
  const projectPhoto = item.repo && repositoryPhoto(item.repo);
  const photo =
    projectPhoto ||
    (item.device
      ? "/products/" + item.device + ".webp"
      : item.repo === "Pan-Chera/Multi-Agent-CAD"
        ? "/card-media/cad.webp"
        : item.repo === "Open-Power-Electronics/OpenPE"
          ? "/card-media/openpe.webp"
          : undefined);
  return (
    <span className="daily-art">
      <Scene
        variant="backdrop"
        art={
          item.category === "Edge AI"
            ? "software"
            : item.category === "PCB"
              ? "platforms"
              : item.category === "CAD"
                ? "manufacturing"
                : item.category === "Robotics"
                  ? "featured-robots"
                  : "devices"
        }
        eager={lead}
      />
      {photo && (
        <img
          src={photo}
          width="480"
          height="330"
          alt=""
          loading={lead ? "eager" : "lazy"}
        />
      )}
      {!projectPhoto &&
        item.device &&
        item.project?.replace("--", "-") !== item.device && (
          <small className="daily-reference">Compatible hardware</small>
        )}
    </span>
  );
}
export function DailyCover({
  date,
  items,
}: {
  date: string;
  items: PickPreview[];
}) {
  const href = "/trends/daily/" + date,
    first = items[0];
  return (
    <div className="daily-cover">
      <a className="daily-lead" href={href}>
        <DailyArt item={first} />
        <div>
          <span className="daily-kicker">
            01 / {first.category} · {readableDay(date)}
          </span>
          <strong>{first.name}</strong>
          <p>{first.what.split(". ")[0].replace(/\.$/, "")}.</p>
          <span className="daily-action">
            Explore all five <Arrow />
          </span>
        </div>
      </a>
      <div className="daily-lineup">
        {items.slice(1).map((item, k) => (
          <a key={item.name} href={href + "#pick-" + (k + 2)}>
            <DailyArt item={item} />
            <div>
              <span className="daily-kicker">
                0{k + 2} / {item.category}
              </span>
              <strong>{item.name}</strong>
            </div>
            <Arrow />
          </a>
        ))}
      </div>
    </div>
  );
}
