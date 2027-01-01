import { merchant } from "../merchant";
import type { Board } from "./design";

// Two outside 1 oz layers on routed FR-4. These are studio guardrails for
// prototypes, not the limits of every service. Sources and margins are in
// docs/pcb-art-studio.md. Units are millimetres unless otherwise indicated.
export const rulesVersion = "2027-01-01.1";
export const etchAllowance = 0.2;
export const fabs = ["PCBWay", "Elecrow", "JLCPCB", "OSH Park"] as const;
export type Fab = (typeof fabs)[number];
export const defaultFab: Fab = "PCBWay";

export type Process = {
  size: [minimum: number, shortSide: number, longSide: number];
  thickness: number[];
  trace: number;
  gap: number;
  ring: number;
  drill: number;
  nonPlatedDrill: number;
  drillSpacing: number;
  slot: number;
  slotFile: "outline" | "drill";
  edge: number;
  holeGap: number;
  slotGap: number;
  ink: number;
  letter: number;
  maskWeb: number;
  quantity: number;
  lead: string;
  stock: string;
};

// Unspecified process limits use conservative house rules. The larger
// clearance for non-plated slots also covers the router's positional error.
const standard = {
  thickness: [0.8, 1, 1.6],
  trace: 0.1,
  gap: 0.1,
  ring: 0.15,
  drill: 0.3,
  nonPlatedDrill: 0.3,
  drillSpacing: 0.35,
  slot: 0.8,
  edge: 0.3,
  holeGap: 0.35,
  slotGap: 0.4,
  ink: 0.15,
  letter: 0.8,
  maskWeb: 0.12,
  quantity: 5,
};
const profiles: Record<Fab, Process> = {
  PCBWay: {
    ...standard,
    size: [3, 600, 1200],
    slotFile: "drill",
    ring: 0.254,
    lead: "PCBWay advertises builds from 24 hours. Check the quoted date for this finish.",
    stock:
      "Standard two-layer FR-4. Matte black and immersion gold can add cost.",
  },
  Elecrow: {
    ...standard,
    size: [10, 550, 550],
    trace: 0.1524,
    gap: 0.1524,
    edge: 0.7,
    slotGap: 0.7,
    slotFile: "outline",
    maskWeb: 0.25,
    lead: "Elecrow shows 4 to 7 working days for standard production. Confirm at checkout.",
    stock:
      "Regular custom PCB. Elecrow recommends wider than 8 mil (0.203 mm) for fine copper.",
  },
  JLCPCB: {
    ...standard,
    size: [3, 600, 670],
    nonPlatedDrill: 0.5,
    slot: 1,
    slotFile: "outline",
    ring: 0.25,
    letter: 1,
    maskWeb: 0.1,
    lead: "JLCPCB advertises builds from 24 hours. Color and ENIG can extend production.",
    stock:
      "Standard two-layer FR-4. Check the gloss with the shop before choosing matte black.",
  },
  "OSH Park": {
    ...standard,
    size: [6.35, 406.4, 558.8],
    thickness: [1.6],
    trace: 0.1524,
    gap: 0.1524,
    ring: 0.127,
    drill: 0.254,
    nonPlatedDrill: 0.254,
    slot: 0.508,
    slotFile: "drill",
    edge: 0.381,
    ink: 0.127,
    maskWeb: 0.1016,
    quantity: 3,
    lead: "OSH Park lists 9 to 12 calendar days to ship standard boards, or up to 5 business days for Super Swift.",
    stock:
      "Two-layer purple service. Choose purple mask, ENIG gold and 1.6 mm stock for 1 oz copper.",
  },
};

export function processFor(fab: Fab, mask: string): Process {
  if (!Object.hasOwn(profiles, fab))
    throw Error("Choose a supported fabrication profile.");
  const rules = profiles[fab];
  if (fab === "JLCPCB" && ["Black", "White", "Matte Black"].includes(mask))
    return { ...rules, maskWeb: 0.13 };
  return rules;
}

export function priceGuide(
  { w, h, d }: Pick<Board, "w" | "h" | "d">,
  fab: Fab,
) {
  // Use the enclosing rectangle for a conservative comparison across shapes.
  const area = (w * h) / 25.4 ** 2;
  const range = "$" + (area * 5).toFixed(2) + " to $" + (area * 10).toFixed(2);
  const reference =
    range +
    " for three " +
    w +
    " × " +
    h +
    " mm boards at OSH Park’s standard and Super Swift rates. This uses the outer dimensions at $5 or $10 per square inch for purple, 1.6 mm ENIG.";
  const basic =
    Math.max(w, h) <= 100
      ? "Basic prototype offers start around $2 to $5 per batch (JLCPCB, five boards or PCBWay, ten)."
      : "This board is larger than 100 × 100 mm. Get a size-specific quote before budgeting.";
  const finish =
    d.finish === "ENIG Gold"
      ? "Large gold areas can raise the ENIG price."
      : "Lead-free HASL prices vary with panel size.";
  return {
    reference,
    guidance: fab === "OSH Park" ? "" : basic + " " + finish,
    lead: processFor(fab, d.mask).lead,
  };
}

// MerchantLink tags the returned original URL. Keep profiles usable
// without exposing an untagged purchase link for an unconfigured shop.
const quotes: Record<Fab, string> = {
  PCBWay: "https://www.pcbway.com/orderonline.aspx",
  Elecrow: "https://www.elecrow.com/pcb-manufacturing.html",
  JLCPCB: "https://cart.jlcpcb.com/quote",
  "OSH Park": "https://oshpark.com/",
};
export function orderDestination(fab: Fab) {
  return merchant(quotes[fab]) ? quotes[fab] : undefined;
}
