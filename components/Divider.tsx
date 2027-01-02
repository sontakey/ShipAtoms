"use client";
import { useEffect, useState } from "react";
import { divider, dividerPair } from "@/lib/engineering";
import { SavedSetups } from "./SavedSetups";
import { SetupLink } from "./Engineering";
import { Copy } from "./Copy";
import { ActionButton } from "./ShellKit";

const fields = [
  "Input (V)",
  "Upper R1 (Ω)",
  "Lower R2 (Ω)",
  "Load (Ω, optional)",
  "Target (V, optional)",
];
const keys = ["vin", "r1", "r2", "load", "target"];
const fmt = (n: number) => String(Number(n.toPrecision(5)));
const valid = (v: string[]) => !!divider(v);

export function Divider() {
  const [v, set] = useState(["5", "10000", "18000", "", "3.2"]);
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
        ["Input current", fmt(d.current * 1000) + " mA"],
        ["Load current", fmt(d.load ? (d.out / d.load) * 1000 : 0) + " mA"],
        ["R1 power", fmt(d.p1 * 1000) + " mW"],
        ["R2 power", fmt(d.p2 * 1000) + " mW"],
      ]
    : [];
  return (
    <section id="convert" className="grid gap-4">
      <h2>Scale a signal</h2>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        {fields.map((label, i) => (
          <label key={label} className="text-sm">
            {label}
            <input
              className="block w-full min-w-0 mt-1 rounded-lg border border-[var(--ui)] p-2 font-mono text-base"
              type="text"
              inputMode="decimal"
              maxLength={32}
              placeholder={i === 3 ? "Open" : i === 4 ? "None" : ""}
              value={v[i]}
              onChange={(e) =>
                set(v.map((s, j) => (j === i ? e.target.value : s)))
              }
            />
          </label>
        ))}
      </div>
      <div
        role="status"
        className="ohm-results rounded-xl p-4 grid gap-3 grid-cols-2 sm:grid-cols-3"
      >
        {d ? (
          results.map(([label, value]) => (
            <div key={label} className="text-sm">
              {label}
              <strong className="block font-mono wrap-anywhere">{value}</strong>
            </div>
          ))
        ) : (
          <span className="col-span-full">
            Enter positive numbers for the input and both resistors. Leave
            unused fields blank. A load must be positive and the target must be
            below the input. Use values from 1e-12 to 1e12.
          </span>
        )}
      </div>
      {d && (
        <>
          <svg
            viewBox="0 0 340 206"
            role="img"
            aria-label={`Input ${v[0]} V through R1 ${v[1]} ohms to output ${fmt(d.out)} V. R2 ${v[2]} ohms ${d.load ? "and parallel load " + v[3] + " ohms " : ""}to common ground.`}
            className="w-full max-w-md mx-auto font-mono text-sm"
          >
            <g fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M118 15v23h-8v34h16V38h-8 M118 72v43h-8v34h16v-34h-8 M118 149v32m-14 0h28m-23 5h18m-13 5h8 M118 94h108" />
              {d.load > 0 && (
                <path d="M226 94v21h-8v34h16v-34h-8 M226 149v19H118" />
              )}
            </g>
            <g fill="currentColor">
              <circle cx="118" cy="15" r="4" />
              <circle cx="118" cy="94" r="4" />
              <circle cx="226" cy="94" r="4" />
              <text x="104" y="20" textAnchor="end">
                {fmt(d.vin)} V
              </text>
              <text x="96" y="50" textAnchor="end">
                R1
                <tspan x="96" dy="18">
                  {fmt(d.top)} Ω
                </tspan>
              </text>
              <text x="96" y="127" textAnchor="end">
                R2
                <tspan x="96" dy="18">
                  {fmt(d.bottom)} Ω
                </tspan>
              </text>
              <text x="226" y="81" textAnchor="middle">
                OUT {fmt(d.out)} V
              </text>
              {d.load > 0 && (
                <text x="244" y="127">
                  Load
                  <tspan x="244" dy="18">
                    {fmt(d.load)} Ω
                  </tspan>
                </text>
              )}
              <text x="146" y="194">
                GND 0 V
              </text>
            </g>
          </svg>
          {d.target > 0 && (
            <>
              <h3>Closest pairs for {fmt(d.target)} V</h3>
              <small>
                100 Ω to 100 kΩ per resistor, including your load. Check
                positive errors against the input limit before wiring.
              </small>
              {([12, 24] as const).map((series) => {
                const p = dividerPair(d.vin, d.target, d.load, series, d.top);
                return (
                  <div
                    key={series}
                    className="flex flex-wrap gap-2 justify-between items-center"
                  >
                    <div>
                      <strong>
                        E{series} · {fmt(p.out)} V
                      </strong>{" "}
                      ({fmt(((p.out - d.target) / d.target) * 100)}%)
                      <br />
                      R1 {p.top} Ω · R2 {p.bottom} Ω
                    </div>
                    <ActionButton
                      onClick={() =>
                        set([v[0], String(p.top), String(p.bottom), v[3], v[4]])
                      }
                    >
                      Use E{series}
                    </ActionButton>
                  </div>
                );
              })}
            </>
          )}
          <div className="flex gap-2 flex-wrap">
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
          v[0] +
          " V · " +
          v[1] +
          " Ω / " +
          v[2] +
          " Ω" +
          (v[3] ? " · load " + v[3] + " Ω" : "")
        }
        restore={set}
        valid={valid}
      />
    </section>
  );
}
