import type { Resource } from "./resources";
import { chassisAmps, copper } from "./wire";

export const wirePage: Resource = {
  section: "charts",
  slug: "wire-gauge-amp-chart",
  title: "Wire gauge amp chart and DC voltage drop calculator",
  art: "layers",
  checkedOn: "2027-01-01",
  answer: "A wire can stay cool and still lose enough voltage to reset a board. Compare common copper sizes in free air, then check the voltage at the far end of your cable.",
  referenceTitle: "Copper wire in free air",
  headers: ["AWG", "Chassis A", "Diameter mm", "Area mm²", "mΩ/m at 20 °C"],
  rows: Array.from(chassisAmps, ([awg, amps]) => {
    const wire = copper(awg);
    return [String(awg), String(amps), wire.diameter.toFixed(3), wire.area.toFixed(3),
      (1000 * wire.ohmsPerMeter).toFixed(2)];
  }),
  sources: [
    ["PowerStream chassis wiring table", "https://www.powerstream.com/Wire_Size.htm"],
    ["NBS Handbook 100, Copper Wire Tables, sections 1 and 2", "https://nvlpubs.nist.gov/nistpubs/Legacy/hb/nbshandbook100.pdf"],
    ["Cerrowire ampacity chart", "https://www.cerrowire.com/products/resources/tables-calculators/ampacity-charts/"],
  ],
  notes: [
    ["A 12 V robot with two 2 m leads",
      "Suppose the drive draws 5 A. Each 18 AWG lead measures 2 m, so current travels 4 m through copper. At 20 °C the loop adds about 4 × 20.95 = 83.8 mΩ. By [Ohm’s law](/tools/ohm-law-calculator), 5 A × 0.0838 Ω costs 0.419 V. That leaves 11.58 V at the drive and heats the pair by about 2.1 W. Switching to 14 AWG cuts the drop to about 0.166 V. Repeat with the motor’s startup current and the lowest loaded battery voltage."],
    ["Set a voltage budget",
      "Subtract the device’s minimum input voltage from the lowest voltage at the source under load. Reserve some of that difference for contacts, fuses and [PCB traces](/charts/pcb-trace-width-current-chart). For a 5 V supply and a board that needs 4.75 V, reserving 0.10 V leaves 0.15 V for the wire. At 2 A that allows 75 mΩ round trip. With 1 m each way, 22 AWG loses about 0.212 V and 20 AWG loses 0.133 V at 20 °C. Check again when warm."],
    ["Check heat and fault protection",
      "Ampacity is continuous current under specified thermal conditions. A cable sleeve, adjacent hot wires or a printer enclosure can trap heat. Check the wire maker’s insulation and ambient temperature limits, bundle corrections, connector ratings and terminal sizes. For a heated bed, check full heater current during warm-up and use flex-rated leads with strain relief where the bed moves. Fit a DC-rated fuse near battery positive. Coordinate its time-current curve with the weakest conductor and connector, and verify voltage and fault interrupt ratings."],
    ["Measure both sides under load",
      "With a meter set to DC volts, measure from source positive to load positive, then from load negative to source negative. Add the readings. Probe across individual crimps to find an unexpected loss. Keep the load steady and avoid shorting adjacent pins. On a microcontroller, use a scope across the supply pins to catch brief radio dips. Use average current for [battery life](/tools/battery-life-calculator) and peak current for a first look at sag."],
    ["How the estimates work",
      "For gauge n, bare diameter d in mm is 0.127 × 92^((36 − n)/39). Area A is πd²/4 in mm². For annealed copper, resistance per metre is 0.017241 / A at 20 °C. Multiply by 1 + 0.00393 × (T − 20) for estimated conductor temperature T in °C. Multiply by twice the one-way length to get loop resistance R. Drop is IR and pair loss is I²R. Calculations use unrounded values. For stranded or plated wire, use the cable maker’s DC resistance when available."],
  ],
  noteSources: [[], [], [], [], [1]],
  faq: [
    ["How many amps can 14 AWG carry?",
      "PowerStream lists 32 A for unbundled chassis wiring in air. Cerrowire lists 15 A in its 60 °C copper NM-B / UF-B column. Those conditions differ. Neither figure sets a fuse size for your project. Mains and building wiring require applicable electrical codes and qualified guidance."],
    ["Can I measure AWG over the insulation?",
      "No. Disconnect power and measure bare solid copper with a micrometer. For stranded wire, add the cross-sectional areas of the individual strands or read the cable marking. The overall bundle includes gaps."],
    ["Does cable length change ampacity?",
      "For identical cooling, each metre at the same current produces the same heat per metre. Doubling the run doubles total loss and voltage drop. A long lead may need thicker copper even when its thermal rating is adequate."],
  ],
  link: "/tools/ohm-law-calculator",
  related: ["/charts/pcb-trace-width-current-chart", "/tools/battery-life-calculator", "/guides/electronics-fundamentals-and-calculators"],
};
