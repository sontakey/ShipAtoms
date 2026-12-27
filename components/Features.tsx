import { PreviewLabel } from "./LibraryKit";
import { Scene } from "./Scene";
import { insertRows } from "@/lib/spec";
import { Arrow } from "./Arrow";
import { resourceCards } from "@/lib";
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
function DimensionPlot() {
  return (
    <svg
      role="img"
      aria-label="CNC Kitchen recommended bore diameters by thread size"
      className="dimension-plot"
      viewBox="0 0 540 210"
    >
      <defs>
        <pattern
          id="dot-grid"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.7" fill="var(--green)" />
        </pattern>
      </defs>
      <text x="44" y="27">
        INSERT BORE / mm
      </text>
      {insertRows.map(([size, , , bore], i) => (
        <g key={size} transform={"translate(" + (69 + 80 * i) + " 0)"}>
          <rect
            x="-25"
            y={169 - bore * 14}
            height={bore * 14}
            width="50"
            fill="url(#dot-grid)"
          />
          <text textAnchor="middle" y={161 - bore * 14}>
            {bore.toFixed(1)}
          </text>
          <text textAnchor="middle" y="192">
            {size}
          </text>
        </g>
      ))}
    </svg>
  );
}
const descriptions: Record<string, string> = {
  "/tools/heat-set-insert-calculator":
    "Choose an insert and adjust the bore for the undersize on a test print.",
  "/tools/esp32-pinout":
    "Find a GPIO by header position and check boot or memory restrictions.",
  "/tools/fab-estimator":
    "Check the narrowest trace and gap in your layout against published fab limits.",
};
export function Features({
  tools = false,
  priorityRow = false,
}: {
  tools?: boolean;
  priorityRow?: boolean;
}) {
  const items = tools
    ? [
        ...resourceCards.filter((c) => c.tag === "tools"),
        {
          href: "/charts",
          name: "Reference charts",
          img: "/layers.webp",
          summary:
            "Copy a dimension table or compare published fabrication limits.",
        },
      ]
    : pillars.map(([name, summary, key, slug]) => ({
        ...sitesList.find((x) => x.img === "/snapshots/" + key + ".webp")!,
        name,
        summary,
        href: "/directory/" + slug,
      }));
  return (
    <div className={"features " + (tools ? "utilities" : "")}>
      {items.map((c, i) => (
        <a href={c.href} key={c.href} className="feature">
          <div className="visual">
            {c.href === "/charts" ? (
              <DimensionPlot />
            ) : tools ? (
              <Scene
                variant="backdrop"
                art={["manufacturing", "devices", "projects"][i % 3]}
                eager={priorityRow && i < 2}
              />
            ) : (
              <img
                loading={priorityRow && i < 2 ? "eager" : "lazy"}
                fetchPriority={priorityRow && i < 2 ? "high" : undefined}
                width={tools ? 510 : 1000}
                height={tools ? 200 : 653}
                src={c.img}
                alt=""
              />
            )}
            {tools && "previewLabel" in c && <PreviewLabel text={c.previewLabel}/>}
            {!tools && (
              <>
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
              </>
            )}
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
            <p>{descriptions[c.href] || c.summary}</p>
            <span>
              Learn more <Arrow />
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
