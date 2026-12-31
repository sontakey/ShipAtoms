const e24 = [
  10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56,
  62, 68, 75, 82, 91,
];

export function standard(r: number, series: 12 | 24) {
  const scale = 10 ** (Math.floor(Math.log10(r)) - 1);
  const mantissa = e24.find(
    (v, i) => (series === 24 || i % 2 === 0) && v * scale >= r * (1 - 1e-14),
  );
  return (mantissa ?? 100) * scale;
}

export function trace(
  i: number,
  rise: number,
  oz: number,
  internal: boolean,
  mm: number,
) {
  const area = (i / ((internal ? 0.024 : 0.048) * rise ** 0.44)) ** (1 / 0.725);
  const mil = area / (oz * 1.378);
  const resistance =
    (1.724e-8 * (1 + 0.00393 * rise) * mm) / 1000 / (area * 25.4e-6 ** 2);
  return { mil, resistance, drop: i * resistance, loss: i * i * resistance };
}

export function battery(
  cap: number,
  usable: number,
  active: number,
  wake: number,
  sleepUA: number,
  sleep: number,
  volts: number,
) {
  const charge = active * wake + (sleepUA / 1000) * sleep;
  const average = charge / (wake + sleep);
  return {
    average,
    duty: (100 * wake) / (wake + sleep),
    hours: (cap * usable) / 100 / average,
    joules: (charge * volts) / 1000,
  };
}

const fields = {
  "pcb-trace-width-calculator": ["amps", "rise", "length"],
  "led-resistor-calculator": ["supply", "forward", "ma", "count"],
  "battery-life-calculator": ["mah", "usable", "activeMa", "activeSec", "sleepUa", "interval", "volts"],
};
export const weights = ["0.5", "1", "2", "3"];

export function setupQuery(id: string, raw: string[], unit: number, layer: number, weight: number) {
  const params = new URLSearchParams();
  fields[id as keyof typeof fields].forEach((name, i) => params.set(name, raw[i]));
  if (id === "pcb-trace-width-calculator") {
    params.set("unit", unit ? "in" : "mm");
    params.set("layer", layer ? "internal" : "external");
    params.set("oz", weights[weight]);
  } else if (id === "battery-life-calculator") {
    params.set("unit", unit ? "min" : "s");
  }
  return params.toString();
}

export function readSetup(id: string, search: string) {
  const params = new URLSearchParams(search);
  const raw = fields[id as keyof typeof fields].map(name => params.get(name) ?? "");
  if (!raw.some(Boolean)) return;
  const unit = Number(params.get("unit") === (id === "pcb-trace-width-calculator" ? "in" : "min"));
  const layer = Number(params.get("layer") === "internal");
  const weight = weights.indexOf(params.get("oz") ?? "1");
  // Require a complete setup so missing settings never silently change a result.
  const expected = new URLSearchParams(setupQuery(id, raw, unit, layer, weight));
  if (weight < 0 || [...expected].some(([key, value]) => params.get(key) !== value)) return;
  if (raw.some(v => v && (!/^-?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i.test(v) || !Number.isFinite(+v)))) return;
  return { raw, unit, layer, weight };
}
