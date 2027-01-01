// PowerStream, Wire_Size.htm, "Maximum amps for chassis wiring" (unbundled in air).
// Keep these published examples independent of the voltage-drop model.
export const chassisAmps = new Map([
  [30, 0.86], [28, 1.4], [26, 2.2], [24, 3.5], [22, 7], [20, 11],
  [18, 16], [16, 22], [14, 32], [12, 41], [10, 55], [8, 73],
  [6, 101], [4, 135], [2, 181],
]);

// NBS Handbook 100, sections 1 and 2. Nominal solid, annealed copper.
export function copper(awg: number) {
  const diameter = 0.127 * 92 ** ((36 - awg) / 39);
  const area = Math.PI * (diameter / 2) ** 2;
  return { diameter, area, ohmsPerMeter: 0.017241 / area };
}

export function wireDrop(awg: number, volts: number, amps: number, meters: number, temp: number) {
  if (!chassisAmps.has(awg) || ![volts, amps, meters, temp].every(Number.isFinite)
    || volts <= 0 || volts > 60 || amps < 0 || meters <= 0 || temp < -40 || temp > 105) return null;
  const resistance = 2 * meters * copper(awg).ohmsPerMeter * (1 + 0.00393 * (temp - 20));
  const drop = amps * resistance;
  const loss = amps * drop;
  const percent = 100 * drop / volts;
  if (![resistance, drop, loss, percent].every(Number.isFinite)) return null;
  return { resistance, drop, loss, percent, load: volts - drop };
}
