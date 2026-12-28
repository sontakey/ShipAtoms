import { useState } from "react";
import { ChoiceStrip } from "./ShellKit";
import "./board.css";
const cases = [
  [
    "Trace gap",
    "Separate the signals",
    "A narrow gap can leave a copper bridge after etching. These two traces belong to different signals.",
    "Move the lower trace away. Measure between the nearest copper edges, then run the clearance check.",
    "0.10 mm gap",
    "0.30 mm gap",
    "Example minimum gap of 0.20 mm.",
  ],
  [
    "Board edge",
    "Leave room for the router",
    "The cutter can nick copper near the outline when it cuts the board out of a panel.",
    "Pull the bend inward. Check the shortest distance from copper to the finished edge, including cutouts.",
    "0.10 mm to edge",
    "0.50 mm to edge",
    "Example minimum edge clearance of 0.30 mm.",
  ],
  [
    "Annular ring",
    "Keep copper around the hole",
    "A drill that lands slightly off center can break through a narrow copper ring. The finished hole here is 0.60 mm across.",
    "Grow the pad from 0.70 to 1.00 mm. For this centered hole, halve the difference between pad and hole diameters to get the ring width.",
    "0.05 mm ring",
    "0.20 mm ring",
    "Example minimum ring of 0.15 mm. Check how your fabricator defines drill size.",
  ],
  [
    "Thermal relief",
    "Help the solder flow",
    "A solid connection to a large ground plane can draw heat away from this pad during hand soldering.",
    "Isolate the pad with a gap and reconnect it with four copper spokes. Size them for the current. High-current or heat-spreading pads may need a solid connection.",
    "Solid plane",
    "Four spokes",
    "Assembly trade-off for a hand-soldered ground pin.",
  ],
];
const gold = "url(#pcbCopper)";
function Diagram({ id, fixed }: { id: number; fixed: boolean }) {
  const y = fixed ? 190 : 158,
    x = fixed ? 355 : 403;
  const color = fixed ? "#94ffbb" : "#ffa481";
  return (
    <svg viewBox="0 0 460 300" aria-hidden="true">
      <defs>
        <linearGradient id="pcbCopper" x2=".3" y2="1">
          <stop stopColor="#fff0bc" />
          <stop offset="1" stopColor="#e69f5d" />
        </linearGradient>
        <linearGradient id="pcbMask" x2="1" y2="1">
          <stop stopColor="#196652" />
          <stop offset="1" stopColor="#06382e" />
        </linearGradient>
        <pattern
          id="pcbGrid"
          width="15"
          height="15"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".85" fill="#b4ffda" opacity=".22" />
        </pattern>
      </defs>
      <rect x="22" y="26" width="406" height="260" rx="22" fill="#05251c" />
      <rect
        x="22"
        y="17"
        width="406"
        height="260"
        rx="22"
        fill="url(#pcbMask)"
        stroke="#71b39b"
        strokeWidth="2"
      />
      <rect
        x="23"
        y="18"
        width="404"
        height="258"
        rx="22"
        fill="url(#pcbGrid)"
      />
      <g fill="none" stroke="#81dcc1" opacity=".29" strokeWidth="3">
        {[0, 8, 16].map((d) => (
          <path
            key={d}
            transform={`translate(0 ${d})`}
            d="M85 34h58l29 29h162m-16 166H159l-23 23H87"
          />
        ))}
      </g>
      {[
        [51, 46],
        [398, 46],
        [51, 248],
        [398, 248],
      ].map(([cx, cy]) => (
        <g key={cx + ":" + cy}>
          <circle
            {...{ cx, cy }}
            r="13"
            fill="#061e19"
            stroke="#90cbb3"
            strokeWidth="4"
          />
        </g>
      ))}
      {id === 0 && (
        <>
          {[130, y].map((cy, i) => (
            <g key={i}>
              <path
                d={`M90 ${cy + (i ? 24 : -24)}h40l24 ${i ? -24 : 24}H306l24 ${i ? 24 : -24}h40`}
                stroke="#ffc886"
                fill="none"
                strokeLinejoin="round"
                strokeWidth="14"
              />
              {[90, 370].map((cx) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={cy + (i ? 24 : -24)}
                  r="12"
                  fill={gold}
                />
              ))}
            </g>
          ))}
          <path
            d={`M226 137h8m-4 0V${y - 7}m-4 0h8`}
            stroke={color}
            strokeWidth="3"
          />
          <circle
            cx="230"
            cy={(130 + y) / 2}
            r="47"
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        </>
      )}
      {id === 1 && (
        <>
          <path
            d={`M100 114H${x - 18}l18 18v36l-18 18H100`}
            stroke="#ffc886"
            strokeWidth="20"
            fill="none"
            strokeLinejoin="round"
          />
          {[114, 186].map((cy) => (
            <circle key={cy} cx="100" cy={cy} r="19" fill={gold} />
          ))}
          <path d="M428 82v134" stroke={color} strokeWidth="4" />
          <path d={`M${x + 10} 150H428`} stroke={color} strokeWidth="4" />
          <path
            d="M383 88v120"
            stroke={color}
            strokeDasharray="5 4"
            strokeWidth="2"
          />
        </>
      )}
      {id === 2 && (
        <>
          <path d="M89 150H230" stroke="#ffc886" strokeWidth="19" />
          <circle cx="89" cy="150" r="20" fill={gold} />
          <circle cx="230" cy="150" r={fixed ? 70 : 49} fill={gold} />
          <circle
            cx="230"
            cy="150"
            r="63"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray="6 5"
          />
        </>
      )}
      {id === 3 && (
        <>
          <rect x="91" y="83" width="278" height="134" fill={gold} rx="12" />
          {fixed && (
            <>
              <circle cx="230" cy="150" r="60" fill="#114c40" />
              <path
                d="M230 85v130m-70-65h140"
                stroke="#f7c380"
                strokeWidth="13"
              />
            </>
          )}
          <circle cx="230" cy="150" r="39" fill={gold} />
        </>
      )}
      {id >= 2 && (
        <circle
          cx="230"
          cy="150"
          r={id === 2 ? 42 : 19}
          stroke="#84552e"
          strokeWidth="2"
          fill="#031e19"
        />
      )}
    </svg>
  );
}
export default function BoardDiagram() {
  const [id, choose] = useState(0),
    [mode, show] = useState(0);
  const [, title, problem, fix, before, after, note] = cases[id];
  return (
    <div className="boardLab">
      <ChoiceStrip
        items={cases.map((c) => c[0])}
        label="PCB check"
        value={id}
        onChange={(i) => {
          choose(i);
          show(0);
        }}
      />
      <div className="boardPair">
        <div className="boardPrint">
          <Diagram id={id} fixed={!!mode} />
          <strong data-fixed={!!mode}>{mode ? after : before}</strong>
        </div>
        <div className="boardStudy">
          <ChoiceStrip
            items={["Problem", "Corrected"]}
            label="Board state"
            value={mode}
            onChange={show}
          />
          <div aria-live="polite">
            <h3>{title}</h3>
            <p>
              {mode ? after : before}. {mode ? fix : problem}
            </p>
          </div>
          <small>{note} Drawings are illustrative.</small>
          <a href={id === 3 ? "/glossary/dfm-dfa" : "/glossary/erc-drc"}>
            {id === 3 ? "Design for assembly" : "Learn about design checks"} →
          </a>
        </div>
      </div>
    </div>
  );
}
