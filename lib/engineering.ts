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
