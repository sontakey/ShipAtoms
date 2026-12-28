"use client";
import { ActionButton } from "@/components/ShellKit";
import { Arrow } from "@/components/Arrow";
import { useState } from "react";
import { current } from "@/lib/spec";
import { Copy } from "./Instruments";
function TraceWidth() {
  const [amps, set] = useState("1");
  const value = Number(amps);
  return (
    <fieldset className="trace-width">
      <legend>PCB trace width calculator</legend>
      <label>
        Current (A)
        <input
          inputMode="decimal"
          type="number"
          min="0"
          max="35"
          step="any"
          value={amps}
          onChange={(e) => {
            set(e.target.value);
          }}
        />
      </label>
      <output aria-live="polite">
        {value > 0 && value <= 35
          ? [true, false].map((outer) => {
              // Invert the same 1 oz, 10 degree curve used to build the table.
              const mil = (value / current(1, outer, 10)) ** (1 / 0.725);
              if (mil > 400)
                return (
                  <span key={String(outer)}>
                    {outer ? "Outer" : "Inner"} · Outside 400 mil curve
                  </span>
                );
              return (
                <span key={String(outer)}>
                  {outer ? "Outer" : "Inner"} · {mil.toPrecision(4)} mil /{" "}
                  {(mil * 0.0254).toPrecision(4)} mm
                </span>
              );
            })
          : "Enter a positive current up to 35 A."}
      </output>
      <p>
        1 oz copper · 10 °C rise. Use the larger of the calculated width and
        your fab’s minimum. Check the actual temperature under load.
      </p>
    </fieldset>
  );
}
export function Chart({
  trace,
  headers,
  rows,
}: {
  trace?: boolean;
  headers: string[];
  rows: string[][];
}) {
  const cols = headers
    .map((_, i) => i)
    .filter((i) => i && rows.every((r) => !isNaN(Number(r[i]))));
  const [chosen, set] = useState(cols[0]);
  const max = Math.max(...rows.map((r) => Number(r[chosen])));
  return (
    <div className="chart">
      <div className="row">
        <label>
          Plot{" "}
          <select value={chosen} onChange={(e) => set(+e.target.value)}>
            {cols.map((c) => (
              <option value={c} key={c}>
                {headers[c]}
              </option>
            ))}
          </select>
        </label>
        <ActionButton onClick={() => window.print()}>
          Print <Arrow />
        </ActionButton>
      </div>
      {trace && <TraceWidth />}
      {rows.map((r) => (
        <div className="bar" key={r[0]}>
          <small>{r[0]}</small>
          <div>
            <i style={{ width: (Number(r[chosen]) / max) * 100 + "%" }} />
          </div>
          <code>{r[chosen]}</code>
        </div>
      ))}
      <Copy
        chart
        label="Copy full table"
        text={[headers, ...rows].map((r) => r.join("\t")).join("\n")}
      />
    </div>
  );
}
