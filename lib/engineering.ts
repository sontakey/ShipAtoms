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

export const ohmPairs = ["VR", "VI", "VP", "IR", "IP", "RP"] as const;
export type OhmPair = (typeof ohmPairs)[number];

// Nonnegative DC magnitudes. A short can carry a known current at zero drop.
export function solveOhm(pair: OhmPair, a: number, b: number) {
  if (![a, b].every((x) => Number.isFinite(x) && x >= 0)) return null;
  let V: number, I: number, R: number, P: number;
  switch (pair) {
    case "VR":
      V = a;
      R = b;
      I = V / R;
      P = V * I;
      break;
    case "VI":
      V = a;
      I = b;
      R = V / I;
      P = V * I;
      break;
    case "VP":
      V = a;
      P = b;
      I = P / V;
      R = V / I;
      break;
    case "IR":
      I = a;
      R = b;
      V = I * R;
      P = V * I;
      break;
    case "IP":
      I = a;
      P = b;
      V = P / I;
      R = V / I;
      break;
    case "RP":
      R = a;
      P = b;
      V = Math.sqrt(R) * Math.sqrt(P);
      I = V / R;
      break;
  }
  const values = { V, I, R, P };
  if (!Object.values(values).every(Number.isFinite)) return null;
  if (a > 0 && b > 0 && Object.values(values).includes(0)) return null;
  return values;
}

export function divider(values: string[]) {
  if (values.length !== 5) return null;
  const numbers = values.map((raw, i) => {
    if (i >= 3 && raw === "") return 0;
    const match = raw.trim().match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+|[kKM])?$/);
    if (!match) return NaN;
    const suffix = match[2];
    const scale = suffix === "M" ? 1e6 : /^[kK]$/.test(suffix) ? 1e3 : 1;
    if (scale !== 1 && (i === 0 || i === 4)) return NaN;
    const n = scale === 1 ? Number(raw) : Number(match[1]) * scale;
    return n >= 1e-12 && n <= 1e12 ? n : NaN;
  });
  if (!numbers.every(Number.isFinite)) return null;
  const [vin, top, bottom, load, target] = numbers;
  if (target >= vin) return null;
  const lower = load ? 1 / (1 / bottom + 1 / load) : bottom;
  const current = vin / (top + lower);
  const out = current * lower;
  const open = (vin / (top + bottom)) * bottom;
  const p1 = current * current * top,
    p2 = (out * out) / bottom;
  if (![current, out, open, p1, p2].every((n) => Number.isFinite(n) && n > 0))
    return null;
  return { vin, top, bottom, load, target, current, out, open, p1, p2 };
}

// Search three resistor decades, breaking equal-error ties by proximity to R1.
export function dividerPair(
  vin: number,
  target: number,
  load: number,
  series: 12 | 24,
  anchor: number,
) {
  const parts = [10, 100, 1000]
    .flatMap((scale) =>
      e24.filter((_, i) => series === 24 || i % 2 === 0).map((n) => n * scale),
    )
    .concat(100000);
  let best:
    | {
        top: number;
        bottom: number;
        out: number;
        error: number;
        distance: number;
      }
    | undefined;
  for (const top of parts)
    for (const bottom of parts) {
      const lower = load ? 1 / (1 / bottom + 1 / load) : bottom;
      const out = (vin / (top + lower)) * lower;
      const error = Math.abs(out - target);
      const distance = Math.abs(Math.log(top) - Math.log(anchor));
      if (
        !best ||
        error < best.error ||
        (error === best.error && distance < best.distance)
      )
        best = { top, bottom, out, error, distance };
    }
  return best!;
}

// A failed attempt consumes a full plate in this conservative estimate.
export function printCost(values: string[]) {
  if (values.length !== 8 || values.some(s => !/^(?:\d+\.?\d*|\.\d+)$/.test(s.trim()))) return null;
  const [grams, price, spool, hours, watts, rate, failure, parts] = values.map(Number);
  if (values.some(s => Number(s) > 1e7) || !grams || !spool || !hours ||
      failure >= 100 || !parts || !Number.isInteger(parts)) return null;
  const material = grams / spool * price;
  const energy = watts * hours / 1000;
  const power = energy * rate;
  const attempt = material + power;
  const total = attempt / (1 - failure / 100);
  if (!Number.isFinite(total)) return null;
  return { material, energy, power, attempt, retries: total - attempt, total, each: total / parts };
}
