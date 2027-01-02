"use client";
import { useEffect, useState } from "react";
import { divider, dividerPair } from "@/lib/engineering";
import { SavedSetups } from "./SavedSetups";
import { SetupLink } from "./Engineering";
import { Copy } from "./Copy";
import { ActionButton } from "./ShellKit";

import styles from "./Divider.module.css";

const fields = [
  "Input (V)",
  "Upper R1 (Ω)",
  "Lower R2 (Ω)",
  "Load (Ω, optional)",
  "Target (V, optional)",
];
const keys = ["vin", "r1", "r2", "load", "target"];
function fmt(n: number) {
  const rounded = Number(n.toPrecision(5));
  return rounded >= 1e8 || (rounded > 0 && rounded < 0.0001)
    ? rounded.toExponential()
    : String(rounded);
}
function resistance(n: number) {
  const [scale, unit] =
    n >= 1e6
      ? ([1e6, "MΩ"] as const)
      : n >= 1000
        ? ([1000, "kΩ"] as const)
        : ([1, "Ω"] as const);
  return fmt(n / scale) + " " + unit;
}

function inputResistance(n: number) {
  return n >= 1000 ? n / 1000 + "k" : String(n);
}

function errorLabel(out: number, target: number) {
  const percent = ((out - target) / target) * 100;
  if (Math.abs(percent) < 1e-10) return "0%";
  const magnitude = Math.abs(percent);
  return (
    (percent > 0 ? "+" : "−") +
    (magnitude < 0.01 ? "<0.01" : String(Number(magnitude.toFixed(2)))) +
    "%"
  );
}

const valid = (v: string[]) => !!divider(v);

export function Divider() {
  const [v, set] = useState(["5", "10k", "18k", "", "3.2"]);
  const [base, url] = useState("");
  useEffect(() => {
    url(location.origin + location.pathname);
    const params = new URLSearchParams(location.search);
    if (keys.some((k) => params.has(k)))
      set(keys.map((k) => params.get(k) ?? ""));
  }, []);
  const d = divider(v);
  const link =
    base +
    "?" +
    new URLSearchParams(keys.map((k, i) => [k, v[i]])) +
    "#convert";
  const results = d
    ? [
        ["Output", fmt(d.out) + " V"],
        ["Unloaded", fmt(d.open) + " V"],
        ["Voltage ratio", fmt((d.out / d.vin) * 100) + "%"],
        ["Input current", fmt(d.current * 1000) + " mA"],
        ["Load current", fmt(d.load ? (d.out / d.load) * 1000 : 0) + " mA"],
        ["R1 power", fmt(d.p1 * 1000) + " mW"],
        ["R2 power", fmt(d.p2 * 1000) + " mW"],
      ]
    : [];
  return (
    <section id="convert" className={styles.instrument}>
      <h2>Calculate your voltage divider</h2>
      <div className={styles.layout}>
        <div className={styles.fields}>
          {fields.map((label, i) => (
            <label key={label} className="text-sm">
              {label}
              <input
                className="block w-full min-w-0 mt-1 rounded-lg border border-[var(--ui)] p-2 font-mono text-base"
                type="text"
                inputMode={i > 0 && i < 4 ? "text" : "decimal"}
                maxLength={32}
                placeholder={i === 3 ? "Open" : i === 4 ? "None" : ""}
                value={v[i]}
                onChange={(e) =>
                  set(v.map((s, j) => (j === i ? e.target.value : s)))
                }
              />
            </label>
          ))}
          <div className={styles.hint}>
            Enter ohms or use <b>10k</b>, <b>4.7k</b> or <b>1M</b>.
          </div>
        </div>
        <div className={styles.panel}>
          <div role="status" className={styles.results}>
            {d ? (
              results.map(([label, value]) => (
                <div key={label} className="text-sm">
                  {label}
                  <strong className="block font-mono wrap-anywhere">
                    {value}
                  </strong>
                </div>
              ))
            ) : (
              <span className="col-span-full">
                Enter positive numbers for the input and both resistors. Leave
                unused fields blank. A load must be positive and the target must
                be below the input. Use values from 1e-12 to 1e12.
              </span>
            )}
          </div>
          {d && (
            <svg
              viewBox="0 0 360 244"
              role="img"
              aria-label={`Input ${fmt(d.vin)} V through R1 ${resistance(d.top)} to output ${fmt(d.out)} V. R2 ${resistance(d.bottom)} ${d.load ? "and parallel load " + resistance(d.load) : ""} to common ground.`}
            >
              <g fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M130 22V212m-15 0h30m-25 6h20m-15 6h10" />
                {d.load > 0 && <path d="M228 108v88h-98" />}
                {[[130, 46], [130, 135], ...(d.load ? [[228, 135]] : [])].map(
                  ([x, y]) => (
                    <rect
                      key={x + "-" + y}
                      x={x - 9}
                      y={y}
                      width="18"
                      height="38"
                      rx="3"
                      fill="var(--resistor)"
                    />
                  ),
                )}
              </g>
              <g fill="currentColor">
                <circle cx="130" cy="22" r="4" />
                <text x="112" y="27" textAnchor="end">
                  {fmt(d.vin)} V
                </text>
                <text x="110" y="60" textAnchor="end">
                  R1
                  <tspan x="110" dy="19">
                    {resistance(d.top)}
                  </tspan>
                </text>
                <text x="110" y="149" textAnchor="end">
                  R2
                  <tspan x="110" dy="19">
                    {resistance(d.bottom)}
                  </tspan>
                </text>
                {d.load > 0 && (
                  <>
                    <circle cx="130" cy="196" r="3.5" />
                    <text x="248" y="149">
                      Load
                      <tspan x="248" dy="19">
                        {resistance(d.load)}
                      </tspan>
                    </text>
                  </>
                )}
                <text x="158" y="222">
                  GND · 0 V
                </text>
              </g>
              <g fill="var(--green)">
                <path d="M130 108H228" stroke="var(--green)" strokeWidth="3" />
                <circle cx="130" cy="108" r="5" />
                <circle cx="228" cy="108" r="5" />
                <text x="228" y="72" textAnchor="middle" fontWeight="600">
                  OUT
                  <tspan x="228" dy="20">
                    {fmt(d.out)} V
                  </tspan>
                </text>
              </g>
            </svg>
          )}
        </div>
        {d && (
          <>
            {d.target > 0 && (
              <div className={styles.pairs}>
                <h3>Closest pairs for {fmt(d.target)} V</h3>
                <div className={styles.hint}>
                  R1 and R2 range from 100 Ω to 100 kΩ.{" "}
                  {d.load
                    ? "Estimates include your " + resistance(d.load) + " load."
                    : "Estimates assume no load."}
                </div>
                {([12, 24] as const).map((series) => {
                  const p = dividerPair(d.vin, d.target, d.load, series, d.top);
                  return (
                    <div key={series} className={styles.pair}>
                      <div>
                        <strong>{fmt(p.out)} V</strong>{" "}
                        <span>{errorLabel(p.out, d.target)}</span>
                        <div>
                          R1 {resistance(p.top)} · R2 {resistance(p.bottom)}
                        </div>
                      </div>
                      <ActionButton
                        onClick={() =>
                          set([
                            v[0],
                            inputResistance(p.top),
                            inputResistance(p.bottom),
                            v[3],
                            v[4],
                          ])
                        }
                      >
                        Use E{series}
                      </ActionButton>
                    </div>
                  );
                })}
                <div className={styles.hint}>
                  A positive error means the output exceeds your target. Check
                  the pin limit.
                </div>
              </div>
            )}
          </>
        )}
      </div>
      {d && (
        <>
          <div className={styles.actions}>
            <Copy
              label="Copy results"
              value={[
                ...fields.map((f, i) => f + " " + (v[i] || "–")),
                ...results.map((r) => r.join(" ")),
              ].join("\n")}
            />
            <SetupLink key={link} link={link} />
          </div>
        </>
      )}
      <SavedSetups
        tool="voltage-divider"
        values={v}
        title={
          d
            ? `${fmt(d.vin)} V · ${resistance(d.top)} / ${resistance(d.bottom)}${d.load ? " · load " + resistance(d.load) : ""}`
            : ""
        }
        restore={set}
        valid={valid}
      />
    </section>
  );
}
