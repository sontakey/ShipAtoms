"use client";
import { useEffect, useState } from "react";
import { printCost } from "@/lib/engineering";
import { SavedSetups } from "./SavedSetups";
import { SetupLink } from "./Engineering";
import { Copy } from "./Copy";
import styles from "./Divider.module.css";

const fields = [
  ["grams", "Filament per plate (g)", "50"],
  ["price", "Spool price ($)", "20"],
  ["spool", "Net weight (g)", "1000"],
  ["hours", "Print time (h)", "4"],
  ["watts", "Average W", "125"],
  ["rate", "Rate ($/kWh)", "0.20"],
  ["failure", "Failures (%)", "10"],
  ["parts", "Parts per plate", "1"],
];
const valid = (v: string[]) => !!printCost(v);
const query = (v: string[]) =>
  "?" + new URLSearchParams(fields.map(([key], i) => [key, v[i]])) + "#convert";
const money = (n: number) =>
  n > 0 && n < 0.01 ? "<$0.01" : "$" + n.toFixed(2);

export function PrintCost() {
  const [v, set] = useState(fields.map((f) => f[2]));
  const [base, setBase] = useState("");
  useEffect(() => {
    setBase(location.origin + location.pathname);
    const params = new URLSearchParams(location.search);
    set(fields.map(([key, , fallback]) => params.get(key) ?? fallback));
  }, []);
  const cost = printCost(v);
  const share = cost?.attempt ? (100 * cost.material) / cost.attempt : 0;
  const link = base + query(v);
  const results = cost
    ? [
        ["Per finished part", money(cost.each)],
        ["Filament", money(cost.material)],
        ["Electricity", money(cost.power)],
        ["One attempt", money(cost.attempt)],
        ["Retry allowance", money(cost.retries)],
        ["Successful plate", money(cost.total)],
        ["Per attempt", Number(cost.energy.toPrecision(4)) + " kWh"],
      ]
    : [];
  return (
    <section id="convert" className={styles.instrument}>
      <h2>Estimate your print</h2>
      <div className={styles.layout}>
        <div className={styles.fields}>
          {fields.map(([key, label], i) => (
            <label key={key} className="text-sm">
              {label}
              <input
                className="block w-full min-w-0 mt-1 rounded-lg border border-[var(--ui)] p-2 font-mono text-base"
                inputMode={key === "parts" ? "numeric" : "decimal"}
                maxLength={16}
                value={v[i]}
                onChange={(e) =>
                  set(v.map((s, j) => (i === j ? e.target.value : s)))
                }
              />
            </label>
          ))}
          <div className={styles.hint}>
            Include supports and purge material. For 90 minutes, enter 1.5
            hours.
          </div>
        </div>
        <div className={styles.panel}>
          <div role="status" className={styles.results}>
            {cost ? (
              results.map(([label, value]) => (
                <div key={label}>
                  {label}
                  <strong className="block font-mono wrap-anywhere">
                    {value}
                  </strong>
                </div>
              ))
            ) : (
              <span className="col-span-full">
                Use nonnegative numbers. Both weights and time must exceed zero.
                Enter at least one whole part and a failure rate below 100%.
              </span>
            )}
            {cost && cost.attempt > 0 && (
              <div className="col-span-full">
                <div className="flex justify-between gap-2 text-sm">
                  <span>Filament {Math.round(share)}%</span>
                  <span>Power {100 - Math.round(share)}%</span>
                </div>
                <div
                  aria-hidden="true"
                  className="mt-2 h-3 overflow-hidden rounded-sm bg-[var(--ui)]"
                >
                  <div
                    className="h-full bg-[var(--green)] motion-safe:transition-[width]"
                    style={{ width: share + "%" }}
                  />
                </div>
              </div>
            )}
            {cost && (
              <div className={styles.hint}>
                Each failure uses a full plate. Labor and machine wear are
                excluded.
              </div>
            )}
          </div>
        </div>
      </div>
      {cost && base && (
        <div className={styles.actions}>
          <Copy
            label="Copy results"
            value={[
              ...fields.map(([, label], i) => label + " " + v[i]),
              ...results.map((row) => row.join(" ")),
            ].join("\n")}
          />
          <SetupLink key={link} link={link} />
        </div>
      )}
      <SavedSetups
        tool="3d-print-cost"
        values={v}
        valid={valid}
        title={
          cost
            ? v[0] + " g · " + v[3] + " h · " + money(cost.each) + " each"
            : ""
        }
        restore={(values) => {
          set(values);
          history.replaceState(history.state, "", query(values));
        }}
      />
    </section>
  );
}
