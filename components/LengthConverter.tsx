"use client";
import { useState } from "react";
import { Copy } from "./Copy";
const units = ["mm", "mil", "inch", "um"];
const scale = [1000, 25.4, 25400, 1];
export default function LengthConverter() {
  const [{ raw, from }, set] = useState({ raw: "6", from: 1 });
  const n = Number(raw.replace(",", "."));
  const valid =
    /^(?:\d+([.,]\d*)?|[.,]\d+)$/.test(raw) && Number.isFinite(n * scale[from]);
  return (
    <section id="convert">
      <h2>Convert PCB dimensions</h2>
      <p>
        Change any field. Copy the numeric value into your layout editor after
        checking its unit. One mil equals 0.001 inch.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {units.map((u, i) => {
          const value =
            i === from
              ? raw
              : valid
                ? String(Number(((n * scale[from]) / scale[i]).toPrecision(12)))
                : "";
          return (
            <div key={u}>
              <label htmlFor={u}>{u === "um" ? "Micrometers (um)" : u}</label>
              <div className="flex items-center gap-2">
                <input
                  className="min-w-0 w-full rounded-lg border border-[var(--line)] p-3 font-mono"
                  id={u}
                  inputMode="decimal"
                  value={value}
                  aria-invalid={i === from && !!raw && !valid}
                  onChange={(e) => set({ raw: e.target.value, from: i })}
                />
                {valid && (
                  <Copy
                    key={value}
                    value={value.replace(",", ".")}
                    label={"Copy " + u}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      {raw && !valid && (
        <p role="alert">Enter a non-negative decimal length.</p>
      )}
    </section>
  );
}
