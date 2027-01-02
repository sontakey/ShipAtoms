"use client";
import { SavedSetups } from "./SavedSetups";
import { useEffect, useState } from "react";
import { ChoiceStrip, ActionButton } from "./ShellKit";
import { Copy } from "./Copy";
import { CellArt, LampArt, TraceArt } from "./InstrumentArt";
import art from "./InstrumentArt.module.css";
import { FilterSelect } from "./Filters";
import { ohmPairs, solveOhm, battery, standard, trace, readSetup, setupQuery, weights } from "@/lib/engineering";

const profiles = [
  ["S3 Wi-Fi sensor", "120", "3", "7", "597"],
  ["C3 BLE beacon", "80", "0.02", "5", "9.98"],
  ["C6 periodic sensor", "25", "1", "7", "59"],
];
const leds = [
  ["Red", "2.0", "#ff342c"],
  ["Amber", "2.1", "#ffa00c"],
  ["Green", "2.2", "#0ae575"],
  ["Blue", "3.2", "#3676ff"],
  ["White", "3.2", "#f8fbff"],
  ["IR", "1.4", ""],
] as const;
const cells = [
  "500 mAh LiPo",
  "1200 mAh LiPo",
  "2500 mAh 18650",
  "2000 mAh 2xAA",
];

const format = (x: number) => String(Number(x.toPrecision(9)));

export default function Engineering({ id }: { id: string }) {
  const pcb = id === "pcb-trace-width-calculator",
    led = id === "led-resistor-calculator";
  const [raw, set] = useState(
    pcb
      ? ["1", "10", ""]
      : led
        ? ["5", "2", "20", "1"]
        : ["1200", "80", ...profiles[0].slice(1), "3.7"],
  );
  const [layer, setLayer] = useState(0),
    [weight, setWeight] = useState(1),
    [unit, setUnit] = useState(0);
  const [base, setBase] = useState("");
  const [preset, setPreset] = useState<(typeof leds)[number] | undefined>(leds[0]);
  function applySetup(search: string) {
    const setup = readSetup(id, search);
    if (setup) {
      set(setup.raw);
      setUnit(setup.unit);
      setLayer(setup.layer);
      setWeight(setup.weight);
      if (led) {
        // Forward voltage alone cannot distinguish blue from white.
        const color = new URLSearchParams(search).get("color");
        setPreset(leds.find(([name, voltage]) =>
          name === color && Number(voltage) === Number(setup.raw[1])));
      }
    }
  }
  useEffect(() => {
    setBase(location.origin + location.pathname);
    applySetup(location.search);
  }, [id, led]);
  const query = setupQuery(id, raw, unit, layer, weight)
    + (led && preset ? "&color=" + preset[0] : "");
  const link = base + "?" + query + "#convert";
  const labels = pcb
    ? [
        "Current (A)",
        "Temperature rise (C)",
        unit ? "Optional length (in)" : "Optional length (mm)",
      ]
    : led
      ? [
          "Supply voltage (V)",
          "Forward voltage per LED (V)",
          "Target current (mA)",
          "Series LED count",
        ]
      : [
          "Battery capacity (mAh)",
          "Usable capacity (%)",
          "Active current (mA)",
          "Active time (s)",
          "Deep sleep (uA)",
          unit ? "Sleep interval (min)" : "Sleep interval (s)",
          "Nominal battery voltage (V)",
        ];
  function edit(i: number, value: string) {
    set(raw.map((v, j) => (i === j ? value : v)));
  }
  function changeUnit(next: number) {
    const i = pcb ? 2 : 5,
      factor = pcb ? 25.4 : 60;
    if (next !== unit && raw[i])
      edit(i, format(Number(raw[i]) * (next ? 1 / factor : factor)));
    setUnit(next);
  }
  const [a, b, c, d, e, f, g] = raw.map(Number);
  let warning = "";
  let traceMil = 0;
  const results: string[] = [];
  const add = (name: string, x: number, u: string) => {
    if (!Number.isFinite(x))
      warning = "Use values within the numerical range of the calculator.";
    results.push(name + "  " + format(x) + " " + u);
  };
  if (
    raw.some(
      (v, i) =>
        !(pcb && i === 2 && !v) &&
        (!v.trim() ||
          !Number.isFinite(+v) ||
          +v < 0 ||
          (+v === 0 && !(!pcb && !led && (i === 4 || i === 5)))),
    )
  )
    warning =
      pcb || led
        ? "Enter positive numbers in the required fields."
        : "Enter positive numbers. Sleep current and interval may be zero.";
  else if (pcb) {
    const t = trace(a, b, +weights[weight], !!layer, c * (unit ? 25.4 : 1));
    if (a > 35 || t.mil > 400 || b > 100)
      warning =
        "Outside the curve limits. Use a thermal model for this design.";
    else {
      traceMil = t.mil;
      add("Width", t.mil, "mil");
      add("Width", t.mil * 0.0254, "mm");
      if (c) {
        add("Resistance", t.resistance * 1000, "mOhm");
        add("Drop", t.drop * 1000, "mV");
        add("Loss", t.loss * 1000, "mW");
      }
    }
  } else if (led) {
    const headroom = a - b * d;
    if (!Number.isSafeInteger(d)) warning = "Use a whole number of LEDs.";
    else if (headroom <= 0)
      warning =
        "The supply must exceed the combined LED forward voltage. Raise the supply or use fewer LEDs in series.";
    else {
      const exact = (headroom * 1000) / c;
      add("Calculated resistance", exact, "ohm");
      for (const series of [12, 24] as const) {
        const r = standard(exact, series),
          power = headroom ** 2 / r;
        add("E" + series, r, "ohm");
        add("Current", (1000 * headroom) / r, "mA");
        add("Dissipation", power * 1000, "mW");
        const index = [0.125, 0.25, 0.5, 1].findIndex((w) => w >= 2 * power);
        results.push(
          "Rating  " +
            (index < 0
              ? "above 1 W, at least " + format(2 * power)
              : ["1/8", "1/4", "1/2", "1"][index]) +
            " W",
        );
      }
    }
  } else if (b > 100) warning = "Usable capacity cannot exceed 100%.";
  else {
    const t = battery(a, b, c, d, e, f * (unit ? 60 : 1), g);
    add("Average", t.average, "mA");
    add("Duty cycle", t.duty, "%");
    add("Runtime", t.hours, "hours");
    add("Runtime", t.hours / 24, "days");
    add("Runtime", t.hours / 720, "30-day months");
    add("Energy per cycle", t.joules, "J");
  }
  return (
    <section id="convert" className="grid gap-4">
      <div className={art.heading}>
        <h2>
          {pcb
            ? "Size a copper trace"
            : led
              ? "Choose a series resistor"
              : "Estimate time between charges"}
        </h2>
        {pcb ? (
          <TraceArt mil={warning ? 0 : traceMil} internal={!!layer} />
        ) : led ? (
          <LampArt color={warning ? undefined : preset?.[2]} />
        ) : (
          <CellArt usable={warning ? 0 : b} capacity={a} />
        )}
      </div>
      {pcb ? (
        <>
          <ChoiceStrip
            label="Copper weight in oz"
            items={weights.map((w) => w + " oz")}
            value={weight}
            onChange={setWeight}
          />
          <ChoiceStrip
            label="Layer"
            items={["External", "Internal"]}
            value={layer}
            onChange={setLayer}
          />
        </>
      ) : led ? (
        <div className={art.presets}>
          {leds.map((lamp) => (
            <ActionButton
              key={lamp[0]}
              aria-pressed={preset === lamp}
              onClick={() => {
                setPreset(lamp);
                edit(1, lamp[1]);
              }}
            >
              {lamp[0]} {lamp[1]} V
            </ActionButton>
          ))}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {cells.map((l, i) => (
              <ActionButton
                key={l}
                onClick={() =>
                  set([
                    l.split(" ")[0],
                    ...raw.slice(1, 6),
                    i === 3 ? "3" : "3.7",
                  ])
                }
              >
                {l}
              </ActionButton>
            ))}
          </div>
          <p>
            Illustrative ESP32 profiles use typical datasheet sleep figures and
            assumed active loads and timings. No board measurements. Replace
            both currents with battery-side readings.
          </p>
          <div className="flex flex-wrap gap-2">
            {profiles.map(([name, ...values]) => (
              <ActionButton
                key={name}
                onClick={() => {
                  setUnit(0);
                  set([...raw.slice(0, 2), ...values, raw[6]]);
                }}
              >
                {name}
              </ActionButton>
            ))}
          </div>
        </>
      )}
      {!led && (
        <ChoiceStrip
          label={pcb ? "Length unit" : "Sleep unit"}
          items={pcb ? ["mm", "in"] : ["seconds", "minutes"]}
          value={unit}
          onChange={changeUnit}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {labels.map((label, i) => (
          <label key={i}>
            {label}
            <input
              className="block min-w-0 w-full rounded-lg border border-[var(--line)] p-3 font-mono"
              type="number"
              step="any"
              value={raw[i]}
              onChange={(ev) => {
                if (led && i === 1) setPreset(undefined);
                edit(i, ev.target.value);
              }}
            />
          </label>
        ))}
      </div>
      {warning ? (
        <p role="alert">{warning}</p>
      ) : (
        <div className="min-w-0 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 [overflow-wrap:anywhere]">
          <h3 className="mb-3 text-[var(--green)]">
            {pcb ? "Minimum trace width" : led ? "Resistor options" : "Battery estimate"}
          </h3>
          <div
            aria-live="polite"
            className="grid gap-3 mb-4 font-mono sm:grid-cols-2"
          >
            {led ? (
              <>
                <div className="sm:col-span-2">{results[0]}</div>
                {[1, 5].map((start) => (
                  <div
                    key={start}
                    className="grid gap-2 border-t border-[var(--line)] pt-3"
                  >
                    <strong>{results[start]}</strong>
                    {results.slice(start + 1, start + 4).map((line) => (
                      <div key={line}>{line}</div>
                    ))}
                  </div>
                ))}
              </>
            ) : (
              results.map((r, i) => <div key={i}>{r}</div>)
            )}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
            <Copy key={results.join()} value={results.join("\n")} label="Copy results" />
            {base && <SetupLink key={link} link={link} />}
          </div>
          <p className="mt-2 text-sm">The link reopens this calculator with your inputs and units.</p>
        </div>
      )}
      <p>
        {pcb
          ? "Assumes 20 C ambient. Length covers one conductor. Round width up and check the return path separately."
          : led
            ? "Ratings allow twice the calculated dissipation. Verify tolerance and temperature derating before assembly."
            : "One cycle includes active time plus sleep. The voltage sets energy, while capacity and current set runtime."}
      </p>
      <SavedSetups tool={id} values={[query]}
        title={pcb ? raw[0]+" A · "+weights[weight]+" oz · "+(layer?"Internal":"External") : led ? raw[0]+" V · "+(preset?.[0] ?? raw[1]+" V")+" · "+raw[2]+" mA" : raw[0]+" mAh · "+raw[2]+" mA · "+raw[5]+(unit?" min":" s")}
        valid={([query]) => !!readSetup(id,query)}
        restore={([query]) => {
          applySetup(query);
          history.replaceState(history.state,"","?"+query+"#convert");
        }} />
    </section>
  );
}

export function SetupLink({ link }: { link: string }) {
  const [manual, setManual] = useState(false);
  return (
    <>
      <Copy
        value={link}
        label="Copy setup link"
        onCopyFailed={() => setManual(true)}
        onCopied={() => setManual(false)}
      />
      {manual && (
        <label className="grid min-w-0 basis-full gap-2 text-sm">
          Clipboard unavailable. Select the link and choose Copy.
          <input
            type="text"
            readOnly
            autoFocus
            aria-label="Setup link"
            className="min-w-0 w-full rounded-lg border border-[var(--line)] bg-transparent p-3 font-mono text-base"
            value={link}
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </>
  );
}

const quantities = {
  V: ["Voltage", ["V", "mV"], [1, 0.001]],
  I: ["Current", ["A", "mA", "µA"], [1, 0.001, 0.000001]],
  R: ["Resistance", ["Ω", "kΩ", "MΩ", "mΩ"], [1, 1000, 1000000, 0.001]],
  P: ["Power", ["W", "mW", "µW"], [1, 0.001, 0.000001]],
} as const;
type Quantity = keyof typeof quantities;
const keys = Object.keys(quantities) as Quantity[];

export function OhmCalculator() {
  const [mode, setMode] = useState(0);
  const [raw, setRaw] = useState({ V: "5", I: "10", R: "500", P: "50" });
  const [units, setUnits] = useState({ V: 0, I: 1, R: 0, P: 1 });
  const pair = ohmPairs[mode];
  const known = keys.filter((k) => pair.includes(k));
  const scale = (k: Quantity) => quantities[k][2][units[k]];
  const [a, b] = known.map((k) =>
    raw[k].trim() ? Number(raw[k]) * scale(k) : NaN,
  );
  const result = solveOhm(pair, a, b);
  return (
    <section id="convert" className="grid gap-4">
      <h2>Choose two known values</h2>
      <ChoiceStrip
        label="Known quantities"
        items={ohmPairs.map((p) => p.split("").join(" + "))}
        value={mode}
        onChange={setMode}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {known.map((k) => {
          const [name, labels] = quantities[k];
          return (
            <div key={k}>
              <label htmlFor={"ohm-" + k}>
                {name} ({k})
              </label>
              <div className="flex gap-2 mt-2 font-mono">
                <input
                  className="min-w-0 w-full rounded-lg border border-[var(--ui)] p-3"
                  id={"ohm-" + k}
                  type="number"
                  step="any"
                  min="0"
                  value={raw[k]}
                  onChange={(e) => setRaw({ ...raw, [k]: e.target.value })}
                />
                <FilterSelect
                  className="rounded-lg border border-[var(--ui)] p-2"
                  label={name + " unit"}
                  value={String(units[k])}
                  onSelect={(v) => setUnits({ ...units, [k]: Number(v) })}
                  options={Object.fromEntries(labels.map((label, i) => [String(i), label]))}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div
        role="status"
        aria-atomic="true"
        className="ohm-results grid gap-4 sm:grid-cols-2 rounded-xl p-5"
      >
        {result ? (
          keys
            .filter((k) => !pair.includes(k))
            .map((k) => {
              const [name, labels, factors] = quantities[k];
              const idx =
                result[k] === 0
                  ? 0
                  : factors.findIndex(
                      (f) => result[k] / f >= 1 && result[k] / f < 1000,
                    );
              const u = Math.max(0, idx);
              return (
                <div key={k}>
                  {name} ({k})
                  <strong className="block font-mono text-xl">
                    {format(result[k] / factors[u])} {labels[u]}
                  </strong>
                </div>
              );
            })
        ) : (
          <span className="col-span-full">
            {![a, b].every(Number.isFinite)
              ? "Enter two finite numbers."
              : a < 0 || b < 0
                ? "Use positive magnitudes or zero."
                : "No unique finite solution. Check the zeros, units and range."}
          </span>
        )}
      </div>
      <small>
        Use DC magnitudes across the same resistor. Each quantity keeps its last
        input when you switch pairs.
      </small>
      <SavedSetups tool="ohm-law" values={[String(mode),...keys.map(k=>raw[k]),...keys.map(k=>String(units[k]))]}
        title={known.map(k=>raw[k]+" "+quantities[k][1][units[k]]).join(" · ")}
        valid={v=>!!ohmPairs[+v[0]] && keys.every((k,i)=>!!quantities[k][1][+v[i+5]])}
        restore={v=>{
          setMode(+v[0]);
          setRaw({V:v[1],I:v[2],R:v[3],P:v[4]});
          setUnits({V:+v[5],I:+v[6],R:+v[7],P:+v[8]});
        }} />
    </section>
  );
}
