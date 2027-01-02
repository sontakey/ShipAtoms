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

// Orders always finish at a fabricator. No payment UI, SDK or keys are loaded.
export const stripeCheckoutEnabled = false;
export type Batch = 5 | 10;
export function copiesFor(fab: Fab, batch?: Batch) {
  return batch === undefined
    ? profiles[fab].quantity
    : fab === "OSH Park"
      ? Math.ceil(batch / 3) * 3
      : batch;
}

// Public starting rates checked 2027-01-01. See docs/pcb-art-studio.md.
// Count the advertised batch even when it exceeds the requested quantity.
// Larger boards use the enclosing area as a budget reference only.
const rates = {
  PCBWay: {
    price: 5,
    count: 10,
    time: "From 24 h",
    upload: "Choose Instant Quote and upload the ZIP on the quote page.",
  },
  Elecrow: {
    price: 1,
    count: 5,
    time: "4–7 workdays",
    upload: "Choose Regular PCB and upload the ZIP under Gerber files.",
  },
  JLCPCB: {
    price: 2,
    count: 5,
    time: "From 24 h",
    upload: "Choose Add Gerber file and upload the ZIP.",
  },
  "OSH Park": {
    price: 5,
    count: 3,
    time: "9–12 days",
    upload:
      "Copy these settings. Upload the ZIP and check the purple two-layer preview.",
  },
} as const;

export function priceGuide(
  { w, h, d }: Pick<Board, "w" | "h" | "d">,
  fab: Fab,
  batch: Batch = 5,
) {
  const { price, count, time, upload } = rates[fab];
  const copies = copiesFor(fab, batch);
  const multiples = Math.ceil(copies / count);
  const osh = fab === "OSH Park";
  const oversized = !osh && Math.max(w, h) > 100;
  const factor = osh ? (w * h) / 25.4 ** 2 : Math.max(1, (w * h) / 10000);
  const total = Math.round(price * multiples * factor * 100) / 100;
  return {
    amount: total,
    display: "$" + (Number.isInteger(total) ? total : total.toFixed(2)),
    time,
    upload,
    copies,
    oversized,
    lead: processFor(fab, d.mask).lead,
  };
}

const quotes: Record<Fab, string> = {
  PCBWay: "https://www.pcbway.com/orderonline.aspx",
  Elecrow: "https://www.elecrow.com/pcb-manufacturing.html",
  JLCPCB: "https://cart.jlcpcb.com/quote",
  "OSH Park": "https://oshpark.com/",
};
export function orderDestination(fab: Fab) {
  const href = quotes[fab];
  // JLCPCB is an approved direct handoff. OSH Park is settings-only.
  return fab === "JLCPCB" || merchant(href) ? href : undefined;
}
