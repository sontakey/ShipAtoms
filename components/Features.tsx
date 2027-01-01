import { ToolCards } from "./ToolCards";
import { Arrow } from "./Arrow";
import { sitesList } from "@/lib/catalog";
const pillars = [
  [
    "Board",
    "Check the schematic against the footprints before you route copper.",
    "atopile",
    "board",
  ],
  [
    "Body",
    "Fit a printed shell around the board and leave room for connectors.",
    "zoo",
    "body",
  ],
  [
    "Fab",
    "Check the factory’s limits and the assembly files it expects.",
    "jlcpcb",
    "fab",
  ],
];
const art = [
  "M3 4h18v16H3zM7 8h10v8H7zM1 8h2m-2 4h2m-2 4h2m18-8h2m-2 4h2m-2 4h2",
  "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
  "M3 21V8l6 3V7l6 4V3h5l1 18zM7 16h2m3 0h2m3 0h1",
];
function Emblem({ i }: { i: number }) {
  return (
    <div className={"emblem emblem-" + i} aria-hidden>
      <div>
        {[-1, 0, 1].map((plane) => (
          <i
            key={plane}
            style={{ transform: "translateZ(" + plane * 18 + "px)" }}
          />
        ))}
      </div>
    </div>
  );
}
export function Features({
  tools = false,
  priorityRow = false,
}: {
  tools?: boolean;
  priorityRow?: boolean;
}) {
  if (tools) return <ToolCards />;
  const items = pillars.map(([name, summary, key, slug]) => ({
    ...sitesList.find((x) => x.img === "/snapshots/" + key + ".webp")!,
    name,
    summary,
    href: "/directory/" + slug,
  }));
  return (
    <div className="features">
      {items.map((c, i) => (
        <a href={c.href} key={c.href} className="feature">
          <div className="visual">
            <img
              loading={priorityRow && i < 2 ? "eager" : "lazy"}
              fetchPriority={priorityRow && i < 2 ? "high" : undefined}
              width={1000}
              height={653}
              src={c.img}
              alt=""
            />
            <Emblem i={i} />
            <span>
              <img
                width={52}
                height={22}
                loading="lazy"
                alt={pillars[i][2]}
                src={"/logos/" + pillars[i][2] + ".svg"}
              />
            </span>
          </div>
          <div className="description">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
            >
              <path d={art[i % 3]} />
            </svg>
            <h3>{c.name}</h3>
            <p>{c.summary}</p>
            <span>
              Learn more <Arrow />
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
