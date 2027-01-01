// One list drives the panel and the saved receipt. A missing result always
// renders as skipped, and an incomplete run cannot release a download.
const labels = {
  design: "Artwork and placement",
  stock: "Size and thickness",
  finish: "Color and finish",
  package: "ZIP and order settings",
  outline: "Board outline",
  drills: "Drill file and plating",
  slots: "Slot shape and position",
  "F_Cu.gtl": "Front copper",
  "B_Cu.gbl": "Back copper",
  "F_Mask.gts": "Front mask openings",
  "B_Mask.gbs": "Back mask openings",
  "F_Silkscreen.gto": "Front silkscreen",
  "B_Silkscreen.gbo": "Back silkscreen",
  copper: "Copper width",
  gaps: "Copper spacing",
  ring: "Copper around plated holes",
  drillSize: "Drill diameter",
  slotSize: "Slot width",
  toolSpacing: "Hole and slot spacing",
  toolEdge: "Holes and slots to edge",
  edge: "Artwork to edge",
  holes: "Artwork to holes",
  slotClearance: "Artwork to slots",
  mask: "Thin mask strips",
  ink: "Ink stroke width",
  lettering: "Printed letter height",
  overlap: "Ink over openings or holes",
  alignment: "Ink beside exposed metal",
  contacts: "Diagonal copper contacts",
  hash: "ZIP fingerprint",
} as const;
export type CheckId = keyof typeof labels;
export type CheckStatus = "passed" | "failed" | "warning" | "skipped";
export type Check = {
  id: CheckId;
  label: string;
  status: CheckStatus;
  detail: string;
};

export class Checks {
  private results = new Map<CheckId, Check>();
  private absent = new Set<CheckId>();

  record(id: CheckId, status: CheckStatus, detail: string) {
    this.absent.delete(id);
    this.results.set(id, { id, label: labels[id], status, detail });
  }
  test(id: CheckId, ok: boolean, proof: string, fix: string) {
    this.record(id, ok ? "passed" : "failed", ok ? proof : fix);
  }
  skip(id: CheckId, why: string) {
    this.record(id, "skipped", why);
  }
  // Only an absent physical feature can make its measurement optional.
  // A missing dependency or unavailable check must still block release.
  noFeature(id: CheckId, why: string) {
    this.skip(id, why);
    this.absent.add(id);
  }
  get failed() {
    return [...this.results.values()].some((c) => c.status === "failed");
  }
  list(reason = "A required file could not be verified.") {
    return (Object.keys(labels) as CheckId[]).map(
      (id) =>
        this.results.get(id) ?? {
          id,
          label: labels[id],
          status: "skipped" as const,
          detail: reason,
        },
    );
  }
  get readyToHash() {
    return (
      !this.failed &&
      (Object.keys(labels) as CheckId[]).every(
        (id) =>
          id === "hash" ||
          this.absent.has(id) ||
          (this.results.has(id) && this.results.get(id)?.status !== "skipped"),
      )
    );
  }
}

export function summarize(checks: Check[]) {
  const counts: Record<CheckStatus, number> = {
    passed: 0,
    failed: 0,
    skipped: 0,
    warning: 0,
  };
  for (const check of checks) counts[check.status]++;
  return counts;
}
