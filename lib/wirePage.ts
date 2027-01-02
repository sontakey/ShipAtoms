import type { Resource } from "./resources";
import { chassisAmps, copper } from "./wire";

export const wirePage: Resource = {
  section: "charts",
  slug: "wire-gauge-amp-chart",
  title: "Wire gauge amp chart and voltage drop calculator",
  art: "layers",
  checkedOn: "2027-01-01",
  answer: "A lower AWG number means thicker copper and less resistance. Check the wire gauge against free-air ampacity, then work out the voltage drop at your device.",
  referenceTitle: "Copper wire in free air",
  headers: ["AWG", "Chassis A", "Ø mm", "Area mm²", "mΩ/m 20 °C"],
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
      "5 A through two 2 m leads of 18 AWG means 4 m of copper, about 4 × 20.95 = 83.8 mΩ at 20 °C.\n\nBy [Ohm’s law](/tools/ohm-law-calculator), 5 A × 0.0838 Ω drops 0.419 V, so the drive sees 11.58 V and the pair burns about 2.1 W. 14 AWG cuts the drop to about 0.166 V. Recheck at motor startup current and the lowest loaded battery voltage."],
    ["Set a voltage budget",
      "Your budget is the lowest loaded source voltage minus the device’s minimum input, less a margin for contacts, fuses and [PCB traces](/charts/pcb-trace-width-current-chart).\n\nA 5 V supply, a 4.75 V board and a 0.10 V margin leave 0.15 V for wire. At 2 A that is 75 mΩ round trip. With 1 m each way at 20 °C, 22 AWG loses about 0.212 V and 20 AWG 0.133 V. Recheck when warm."],
    ["Check heat and fault protection",
      "Ampacity is continuous current under stated thermal conditions. Sleeves, nearby hot wires and printer enclosures trap heat, so check the maker’s insulation and ambient limits, bundle corrections, connector ratings and terminal sizes.\n\nSize heated-bed leads for full warm-up current, and use flex-rated wire with strain relief where the bed moves.\n\nFit a DC-rated fuse near battery positive. Match its time-current curve to the weakest wire or connector, and check its voltage and fault interrupt ratings."],
    ["Measure both sides under load",
      "On DC volts, measure source positive to load positive, then load negative to source negative, and add them. Probe across single crimps to find a bad one.\n\nKeep the load steady and don’t short neighboring pins. A scope across a microcontroller’s supply pins catches brief radio dips. Use average current for [battery life](/tools/battery-life-calculator) and peak current for sag."],
    ["How the estimates work",
      "For gauge n, diameter d in mm is 0.127 × 92^((36 − n)/39) and area A is πd²/4 mm². Annealed copper at 20 °C is 0.017241 / A Ω per metre.\n\nAt conductor temperature T °C, multiply by 1 + 0.00393 × (T − 20). Loop resistance R uses twice the one-way length. Drop is IR and pair loss is I²R, from unrounded values. For stranded or plated wire, use the maker’s DC resistance."],
  ],
  noteSources: [[], [], [], [], [1]],
  faq: [
    ["How many amps can 14 AWG carry?",
      "PowerStream lists 32 A for unbundled chassis wire in air. Cerrowire lists 15 A in its 60 °C copper NM-B / UF-B column. Neither sets your fuse size, and mains or building wiring needs the electrical code and qualified help."],
    ["Can I measure AWG over the insulation?",
      "No. Cut power and measure bare solid copper with a micrometer. Stranded bundles have gaps, so add the strand areas or read the cable marking."],
    ["Does cable length change ampacity?",
      "Not per metre, with the same cooling. But doubling the run doubles total loss and voltage drop, so a long lead may need thicker copper anyway."],
  ],
  link: "/tools/ohm-law-calculator",
  related: ["/charts/pcb-trace-width-current-chart", "/tools/battery-life-calculator", "/guides/electronics-fundamentals-and-calculators"],
};
