"use client";
import { SavedSetups } from "./SavedSetups";
import { ChoiceStrip, ActionButton } from "@/components/ShellKit";
import { SearchField } from "./PageKit";
import { Logo } from "@/components/Logo";
import { Arrow } from "@/components/Arrow";
import { Allowance } from "./Allowance";
import { useState } from "react";
import { insertRows, processes, boards, cautions, fabs } from "@/lib/spec";
export function Copy({
  text,
  label = "Copy table",
  chart = false,
}: {
  text: string;
  label?: string;
  chart?: boolean;
}) {
  const [done, set] = useState("");
  return (
    <>
      <ActionButton
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            set("Copied");
            if (chart) eventHit("chart_copied");
            setTimeout(() => set(""), 2300);
          } catch {
            set("Select below");
          }
        }}
      >
        {done || label}
      </ActionButton>
      {done === "Select below" && (
        <textarea
          aria-label={label}
          readOnly
          value={text}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  );
}
export function eventHit(name: string) {
  window.dispatchEvent(new CustomEvent("shipatoms", { detail: name }));
}
function Insert() {
  const [a, choose] = useState(2),
    [b, process] = useState(0),
    [offset, set] = useState("0");
  const [type, len, od, hole, wall] = insertRows[a],
    [method, rate, min] = processes[b],
    cad = hole + Number(offset),
    depth = len + 1;
  const tol = Math.max((hole * rate) / 100, min),
    ok = offset !== "" && Math.abs(+offset) <= tol;
  const f = (n: number) => n.toFixed(2);
  const data = `// CNC Kitchen ${type} • ${method} • mm\nhole_d = ${f(cad)};\ndepth_min = ${f(depth)};\nwall_min = ${f(wall)};\nboss_d_min = ${f(cad + 2 * wall)};`;
  const scale = Math.min(195 / depth, 174 / od),
    r = (cad * scale) / 2,
    y = 65 + depth * scale,
    d = (od * scale) / 2;
  return (
    <>
      <div className="instrument calculator">
        <div className="inputs">
          <h2>Insert size</h2>
          <ChoiceStrip label="Insert size"
            items={insertRows.map((r) => r[0])}
            value={a}
            onChange={choose}
          />
          <h2>Print process</h2>
          <ChoiceStrip label="Print process"
            items={processes.map((r) => r[0])}
            value={b}
            onChange={(i) => {
              process(i);
              set("0");
            }}
          />
          <h2>Test print</h2>
          <label>
            Measured hole undersize (mm)
            <input
              type="number"
              step=".01"
              value={offset}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <p>
            Enter nominal minus measured diameter on a test print. The published
            tolerance at this size is ±{f(tol)} mm. It describes uncertainty,
            not a preset offset.
          </p>
          {b === 1 ? (
            <p className="warn">
              Cured SLA resin does not melt like thermoplastic. Use this as a
              sizing reference only. Choose a resin-compatible fastener.
            </p>
          ) : b === 2 ? (
            <p>
              Check the powder material and process with your print service.
              Test heat insertion on a spare part.
            </p>
          ) : null}
          {!ok ? (
            <p role="alert">
              Enter a measurement within ±{f(tol)} mm or recalibrate the
              printer.
            </p>
          ) : (
            b !== 1 && <Copy label="Copy CAD parameters" text={data} />
          )}
        </div>
        <div className="diagram results-panel">
          <small>FIG. 01 / {type} · SECTION A–A</small>
          {!ok && <p>Check the measured undersize to see the section.</p>}
          {ok && (
            <>
              <svg
                viewBox="0 0 370 320"
                role="img"
                aria-label={
                  type + " insert section. Hole " + f(cad) + " millimeters"
                }
              >
                <defs>
                  <pattern
                    id="hatch"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                  >
                    <path d="M0 8L8 0" stroke="#36553d" />
                  </pattern>
                  <pattern
                    id="gold"
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="4" height="4" fill="#1e5629" />
                    <circle cx="2" cy="2" r="1.5" fill="#a4ff89" />
                  </pattern>
                </defs>
                <path
                  d={`M32 65H${185 - r}V${y}H${185 + r}V65H338V286H32Z`}
                  fill="url(#hatch)"
                  stroke="#84ba90"
                />
                <path d="M185 15V304" strokeDasharray="5 5" stroke="#7fa08c" />
                {[-1, 1].map((sign) => (
                  <g
                    key={sign}
                    transform={`translate(185 65) scale(${sign} 1)`}
                  >
                    <rect
                      x={d * 0.53}
                      width={d * 0.47}
                      height={len * scale}
                      fill="url(#gold)"
                    />
                    {Array.from({ length: 14 }, (_, i) => (
                      <path
                        key={i}
                        stroke="#0c2412"
                        strokeWidth="1.4"
                        d={`M${d * 0.53} ${((i + 0.4) * len * scale) / 14}l${d * 0.47} -4`}
                      />
                    ))}
                  </g>
                ))}
                <g stroke="#7cff6b" fill="none">
                  <path
                    d={`M${185 - r} 60V32v9h${2 * r}v-9 28M300 65h20m-10 0V${y}h-10 20`}
                  />
                </g>
                <g
                  fontFamily="IBM Plex Mono"
                  fill="#bcffac"
                  textAnchor="middle"
                  fontSize="15"
                >
                  <text x="185" y="27">
                    Ø {f(cad)} mm
                  </text>
                  <text
                    transform={`translate(332 ${(65 + y) / 2}) rotate(-90)`}
                  >
                    {f(depth)} min
                  </text>
                </g>
              </svg>
              <dl aria-live="polite">
                {[
                  ["CAD bore", "Ø " + f(cad)],
                  ["Min. depth", f(depth)],
                  ["Min. wall", f(wall)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v} mm</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
      <SavedSetups tool="insert" values={[String(a),String(b),offset]} title={type+" · "+method+" · "+offset+" mm"}
        valid={v=>!!insertRows[+v[0]] && !!processes[+v[1]]}
        restore={v=>{choose(+v[0]);process(+v[1]);set(v[2])}} />
      <Allowance method={b} />
    </>
  );
}
function Pinout() {
  const [i, board] = useState(0),
    [j, pick] = useState(3),
    [q, search] = useState("");
  const { pins, name } = boards[i],
    sel = pins[j];
  return (
    <div className="instrument">
      <div>
        <h2>Choose a board</h2>
        <ChoiceStrip label="Board"
          items={["ESP32", "ESP32-S3", "ESP32-C3"]}
          value={i}
          onChange={(k) => {
            board(k);
            pick(3);
            search("");
          }}
        />
        <h3>{name}</h3>
        <a className="board-link" href={boards[i].url}>
          <img
            width={[498, 531, 396][i]}
            height={[388, 386, 324][i]}
            src={"/board-" + i + ".webp"}
            alt={"Espressif " + name + " board"}
          />
        </a>
        <p>{cautions[i]}</p>
        <label>
          Find a function or pin
          <SearchField
            label="Find a function or pin" placeholder="GPIO4, ADC, U0TXD…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <div className="selection" aria-live="polite">
          <small>
            {sel[0]} · {sel[1]} · {sel[2]}
          </small>
          <h3 className="mono">{sel[3]}</h3>
        </div>
        <p>
          Labels follow the header numbering in the{" "}
          <a href={boards[i].url}>
            board guide <Arrow />
          </a>
          . Check the orientation before wiring.
        </p>
      </div>
      <div
        className="pins"
        style={{ gridTemplateRows: `repeat(${pins.length / 2},auto)` }}
      >
        {pins.map((p, n) => (
          <button
            aria-label={p.join(" ")}
            key={p[0]}
            title={p[3]}
            aria-pressed={n === j}
            className={
              p.join(" ").toLowerCase().includes(q.toLowerCase()) ? "" : "muted"
            }
            onClick={() => pick(n)}
          >
            <small>{p[0]}</small>
            {p[1]}
          </button>
        ))}
      </div>
    </div>
  );
}
function Fab() {
  const [trace, width] = useState("0.15"),
    [gap, space] = useState("0.15");
  return (
    <>
    <div className="fab calculator">
      <div className="inputs">
        {[
          ["Trace width", trace, width],
          ["Spacing", gap, space],
        ].map(([label, x, set]) => (
          <div key={String(label)}>
            <h2>{String(label)}</h2>
            <label>
              {String(label)} (mm)
              <input
                type="number"
                step=".01"
                min=".001"
                value={String(x)}
                onChange={(e) => (set as typeof width)(e.target.value)}
              />
            </label>
          </div>
        ))}
        <p>
          Two-layer boards with 1 oz copper. Local check only. No file upload or
          quote request.
        </p>
      </div>
      <div className="fabrows results-panel" aria-live="polite">
        <h3>
          {Math.min(+trace, +gap) > 0
            ? fabs.filter((f) => Math.min(+trace, +gap) >= f.limit - 1e-8)
                .length +
              " of " +
              fabs.length +
              " meet both limits"
            : "Check input"}
        </h3>
        {fabs.map((f) => (
          <div key={f.name}>
            {f.logo === "oshpark" ? (
              <img
                width={1000}
                height={653}
                loading="lazy"
                src="/snapshots/oshpark.webp"
                alt=""
              />
            ) : (
              <Logo name={f.logo} />
            )}
            <a href={f.url}>
              {f.name} <Arrow />
            </a>
            <small>≥ {f.limit.toFixed(4)} mm each</small>
            <strong
              className={
                Math.min(+trace, +gap) < f.limit - 1e-8 ? "caution" : ""
              }
            >
              {Math.min(+trace, +gap) <= 0
                ? "Check input"
                : Math.min(+trace, +gap) >= f.limit - 1e-8
                  ? "Within both limits"
                  : "Below minimum"}
            </strong>
            <p>{f.lead}</p>
          </div>
        ))}
      </div>
    </div>
    <SavedSetups tool="fab" values={[trace,gap]} title={trace+" mm trace · "+gap+" mm gap"}
      restore={v=>{width(v[0]);space(v[1])}} />
    </>
  );
}
export default function Instruments({ id }: { id: string }) {
  return (
    <section className="workbench" id="workbench">
      {id === "esp32-pinout" ? (
        <Pinout />
      ) : id === "fab-estimator" ? (
        <Fab />
      ) : (
        <Insert />
      )}
    </section>
  );
}
