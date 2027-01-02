import { resourceCards } from "@/lib";
import { insertRows } from "@/lib/spec";
import { Arrow } from "./Arrow";
import { PreviewLabel } from "./LibraryKit";

const mint = "var(--aqua)";
const peach = "#ffb68a";
const paper = "var(--panel)";
const highlight = "tool-highlight";

// A second stroke lets the signal move while the schematic stays readable.
function Signal({ d }: { d: string }) {
  return (
    <>
      <path d={d} />
      <path className="tool-signal" d={d} pathLength="1" />
    </>
  );
}

const previews: Partial<Record<string, [string, React.ReactNode]>> = {
  "/tools/heat-set-insert-calculator": [
    "Size the bore for a heat-set insert.",
    <>
      <path fill={paper} d="M9 26h31v47h40V26h31v58H9Z" />
      <path d="M10 40l14-14M10 55l29-29M10 70l29-29M11 84l28-28M26 84l13-13M81 40l14-14M81 55l29-29M81 70l29-29M82 84l28-28M97 84l13-13" />
      <g className="tool-insert">
        <path
          className={highlight}
          fill={peach}
          d="M39 26h14v40H39l-3-7 4-6-4-6 4-6-4-6ZM81 26H67v40h14l3-7-4-6 4-6-4-6 4-6Z"
        />
        <path d="M53 32l-6 4 6 4-6 4 6 4-6 4 6 4-6 4M67 32l6 4-6 4 6 4-6 4 6 4-6 4 6 4" />
      </g>
      <path
        className="tool-measure"
        d="M39 21V7m42 14V7M12 14h27l-5-3m5 3-5 3m74-3H81l5-3m-5 3 5 3"
      />
      <text x="60" y="18">
        4 mm
      </text>
    </>,
  ],
  "/tools/esp32-pinout": [
    "Find pins and check boot restrictions.",
    <>
      <rect x="10" y="12" width="64" height="72" rx="5" fill={mint} />
      <path fill={paper} d="M26 21h32v36H26zM33 73h18v15H33z" />
      <path d="M30 30v-6h5v6h5v-6h5v6h5v-6h4M26 34h32M30 63h6m12 0h6" />
      {[18, 66].map((x) =>
        [22, 32, 42, 52, 62, 72].map((y) => (
          <circle
            key={x + y * 100}
            cx={x}
            cy={y}
            r="3"
            fill={y === 42 || y === 52 ? peach : paper}
          />
        )),
      )}
      <Signal d="M69 42h11l7-8h24" />
      <Signal d="M69 52h11l7 8h24" />
      <text x="98" y="28">
        GPIO
      </text>
      <circle className={highlight} cx="66" cy="42" r="4" fill={peach} />
    </>,
  ],
  "/tools/fab-estimator": [
    "Check trace and gap limits by fab.",
    <>
      <path fill={mint} d="M7 9h106v11H7zM7 48h106v11H7z" />
      <path
        className="tool-measure"
        d="M25 21v26m-4-20 4-6 4 6m-8 14 4 6 4-6"
      />
      <text x="75" y="38">
        0.10 mm
      </text>
      <rect
        x="28"
        y="68"
        width="64"
        height="22"
        rx="6"
        fill="var(--selected)"
      />
      <path className="tool-draw" pathLength="1" d="M36 79l4 4 7-8" />
      <text x="68" y="83">
        PASS
      </text>
    </>,
  ],
  "/tools/ohm-law-calculator": [
    "Enter two values to solve for the rest.",
    <>
      <text x="60" y="17" fontSize="15">
        V = I × R
      </text>
      <Signal d="M9 51h22l5-8 8 16 8-16 8 16 8-16 8 16 8-16 5 8h22" />
      <text x="60" y="35">
        500 Ω
      </text>
      <rect
        className={highlight}
        x="7"
        y="66"
        width="106"
        height="23"
        rx="5"
        fill={peach}
      />
      <text className="tool-result" x="60" y="82">
        5 V → 10 mA
      </text>
    </>,
  ],
  "/tools/pcb-trace-width-calculator": [
    "Size copper traces for a target current.",
    <>
      <path fill={peach} d="M7 66h21l30-30h55v20H66L36 86H7Z" />
      <Signal d="M7 76h25l30-30h51" />
      <path
        className="tool-measure"
        d="M91 13v22l-4-6m4 6 4-6M91 80V57l-4 6m4-6 4 6"
      />
      <circle className={highlight} cx="18" cy="76" r="6" fill={paper} />
      <text x="44" y="23">
        0.5 mm
      </text>
    </>,
  ],
  "/tools/3d-print-cost-calculator": [
    "Estimate filament and power per part.",
    <>
      <ellipse cx="42" cy="49" rx="26" ry="35" />
      <ellipse cx="42" cy="49" rx="8" ry="11" />
      <path d="M42 14h24a26 35 0 0 1 0 70H42M54 18a26 35 0 0 1 0 62M65 20a26 35 0 0 1 0 58M79 61v28h22" />
    </>,
  ],
  "/tools/voltage-divider-calculator": [
    "Scale a sensor signal and check loading.",
    <>
      <path d="M46 8v14m0 18v20m0 18v9m-10 0h20m-16 4h12m-8 4h4m0-45h41" />
      <rect x="40" y="22" width="12" height="18" />
      <rect x="40" y="60" width="12" height="18" />
      <circle cx="46" cy="50" r="3" fill="currentColor" />
      <text x="81" y="41">OUT</text>
    </>,
  ],
  "/tools/led-resistor-calculator": [
    "Choose a series resistor for your LED.",
    <>
      <path d="M16 47h13l5-9 8 18 8-18 8 18 5-9h12m18 0h13v30H64m-8 0H16V47M56 67v20m8-16v12M93 35v24" />
      <path className={highlight} fill={peach} d="M75 35v24l18-12Z" />
      <path
        className="tool-light"
        d="M76 27l12-12h-6m6 0v6m0 9 12-12h-6m6 0v6"
      />
      <text x="40" y="26">
        330 Ω
      </text>
    </>,
  ],
  "/tools/battery-life-calculator": [
    "Estimate runtime from wake and sleep cycles.",
    <>
      <rect x="22" y="12" width="72" height="33" rx="5" fill={paper} />
      <path d="M94 22h5v13h-5" />
      {[28, 44, 60, 76].map((x, i) => (
        <rect
          key={x}
          className={i === 3 ? "tool-bar tool-highlight" : "tool-bar"}
          style={{ animationDelay: i * 65 + "ms" }}
          x={x}
          y="18"
          width="11"
          height="21"
          fill={i === 3 ? peach : mint}
        />
      ))}
      <Signal d="M9 80h12V57h8v23h26V57h8v23h26V57h8v23h14" />
    </>,
  ],
  "/tools/esp32-simulator": [
    "Compare virtual boards and firmware support.",
    <>
      <rect x="10" y="11" width="100" height="74" rx="6" fill={paper} />
      <path d="M10 28h100M18 20h2m5 0h2m5 0h2M22 44l7 6-7 6m11 0h9" />
      <Signal d="M20 73h25V62h13v11h22V62h13v11h7" />
      <text x="61" y="52">
        RUN
      </text>
      <path className={highlight} fill={mint} d="M85 38v18l14-9Z" />
    </>,
  ],
  "/tools/mm-to-mil-converter": [
    "Convert PCB dimensions between units.",
    <>
      <text x="60" y="21">
        2.54 mm
      </text>
      <rect
        className={highlight}
        x="10"
        y="32"
        width="100"
        height="30"
        rx="3"
        fill={peach}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          className="tool-draw"
          pathLength="1"
          style={{ animationDelay: i * 32 + "ms" }}
          d={`M${20 + 10 * i} 32v${i % 2 ? 16 : 11}`}
        />
      ))}
      <text x="60" y="83">
        100 mil
      </text>
    </>,
  ],
  "/charts": [
    "Compare bore sizes and fabrication limits.",
    <>
      {insertRows.map(([size, , , bore], i) => (
        <rect
          key={size}
          className={i === 5 ? "tool-bar tool-highlight" : "tool-bar"}
          style={{ animationDelay: i * 45 + "ms" }}
          x={10 + i * 17}
          y={70 - bore * 7}
          width="13"
          height={bore * 7}
          fill={i === 5 ? peach : mint}
        />
      ))}
      <text x="60" y="86">
        M2 – M6
      </text>
    </>,
  ],
};

export function ToolCards() {
  const items = [
    ...resourceCards.filter((c) => c.tag === "tools"),
    {
      href: "/charts",
      name: "Reference charts",
      summary: "",
      previewLabel: insertRows.length + " bore sizes",
    },
  ];
  return (
    <div className="features utilities">
      {items.map(({ href, name, previewLabel, summary }) => {
        const [description, drawing] = previews[href] ?? [summary, null];
        return (
          <a key={href} href={href} className="tool-card">
            {drawing && (
              <div className="tool-panel">
                <svg
                  className="tool-preview"
                  viewBox="0 0 120 96"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  {drawing}
                </svg>
              </div>
            )}
            <div className="tool-copy">
              <PreviewLabel text={previewLabel} />
              <h3>{name}</h3>
              <p>{description}</p>
              <span className="tool-link">
                Learn more <Arrow />
              </span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
