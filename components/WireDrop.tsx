"use client";

import { SavedSetups } from "./SavedSetups";
import { useState } from "react";
import { chassisAmps, wireDrop } from "@/lib/wire";
import { FilterSelect } from "./Filters";
import { SectionHeading } from "./LibraryKit";

const fields = [
  ["Supply (V)", 0, 60],
  ["Load current (A)", 0, undefined],
  ["One-way length (m)", 0, undefined],
  ["Copper temperature (°C)", -40, 105],
] as const;
const format = (n: number) => String(Number(n.toPrecision(4)));

export function WireDrop() {
  const [awg, setAwg] = useState("18");
  const [raw, setRaw] = useState(["12", "5", "2", "20"]);
  const [v, a, m, t] = raw.map(x => x.trim() ? Number(x) : NaN);
  const result = wireDrop(Number(awg), v, a, m, t);
  return (
    <section id="convert">
      <SectionHeading>DC voltage drop calculator</SectionHeading>
      <p>Enter the distance from source to load once. The return wire is included. Use the expected copper temperature under load.</p>
      <div className="workbench grid gap-5">
        <svg viewBox="0 0 360 76" className="w-full max-w-lg mx-auto" role="img"
          aria-label="Current flows from supply positive to the load, then returns to negative over the same distance.">
          <g fill="none" stroke="var(--green)" strokeWidth="2">
            <rect x="2" y="12" width="74" height="52" rx="6" />
            <rect x="284" y="12" width="74" height="52" rx="6" />
            <path d="M76 21H284 M76 55H284 M245 16l7 5-7 5 M115 50l-7 5 7 5" />
          </g>
          <g fill="currentColor" fontFamily="var(--mono)" fontSize="13" textAnchor="middle">
            <text x="35" y="42">Source</text><text x="321" y="42">Load</text>
            <text x="65" y="25">+</text><text x="65" y="59">−</text>
            <text x="180" y="14">Outgoing</text><text x="180" y="72">Return</text>
            <text x="180" y="42">{result ? format(m) + " m each" : "Equal leads"}</text>
          </g>
        </svg>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([label, min, max], i) => (
            <label className="grid gap-2 min-w-0" key={label}>
              {label}
              <input type="number" step="any" min={min} max={max} value={raw[i]}
                onChange={e => setRaw(raw.map((x, j) => i === j ? e.target.value : x))} />
            </label>
          ))}
        </div>
        <FilterSelect label="Copper gauge" value={awg} onSelect={setAwg}
          options={Object.fromEntries([...chassisAmps.keys()].map(n => [n, n + " AWG"]))} />
        <div aria-live="polite" aria-atomic="true">
          {!result ? <p>Use a positive supply up to 60 V, current of zero or more, positive length and copper between −40 and 105 °C.</p>
            : result.load <= 0 ? <p>The wire alone would consume the entire supply or more. This current cannot reach a powered load. Reduce length or current, or try thicker copper.</p>
            : <>
              <dl className="grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5">
                {[
                  ["Voltage at load", format(result.load) + " V"],
                  ["Pair drop", format(result.drop) + " V"],
                  ["Supply lost", format(result.percent) + "%"],
                  ["Pair heating", format(result.loss) + " W"],
                  ["Loop length", format(2 * m) + " m"],
                  ["Loop resistance", format(result.resistance) + " Ω"],
                ].map(([name, value]) => <div key={name}><dt>{name}</dt>
                  <dd className="font-mono text-xl text-[var(--green)]">{value}</dd></div>)}
              </dl>
              {a > chassisAmps.get(Number(awg))! && <p><strong>Above the published free-air chassis figure.</strong> Review wire and termination ratings before applying power.</p>}
            </>}
        </div>
        <small>Electrical estimate only. Assumes steady DC and two identical copper leads. Excludes contacts, source sag and self-heating feedback. Check thermal limits separately.</small>
      </div>
      <SavedSetups tool="wire-drop" values={[awg,...raw]} title={awg+" AWG · "+raw[1]+" A · "+raw[2]+" m"}
        valid={v=>chassisAmps.has(+v[0])} restore={([gauge,...fields])=>{setAwg(gauge);setRaw(fields)}} />
    </section>
  );
}
