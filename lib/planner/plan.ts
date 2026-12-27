export type Part = {
  name: string;
  quantity: number | null;
  source: string;
  lines: string;
  price: null;
  stock: null;
};
export type Asset = {
  path: string;
  kind:
    | "Print"
    | "CAD"
    | "PCB"
    | "Schematic"
    | "Gerber"
    | "Drill"
    | "Placement"
    | "BOM"
    | "Firmware"
    | "Wiring"
    | "Assembly";
};
export type Snapshot = {
  repo: string;
  commit: string;
  title: string;
  variant: string;
  platform: string;
  reviewed: boolean;
  parts: Part[];
  hardwareGuide?: { path: string; line: string };
  files: Asset[];
  license: { name: string; path?: string; credit: string; notes: string };
  issues: string[];
};
export function part(
  name: string,
  lines: string,
  quantity: number | null = null,
  source = "README.md",
): Part {
  return { name, lines, quantity, source, price: null, stock: null };
}
export function source(
  s: Pick<Snapshot, "repo" | "commit">,
  path?: string,
  lines?: string,
) {
  const root = "https://github.com/" + s.repo;
  return path
    ? root +
        "/blob/" +
        s.commit +
        "/" +
        path.split("/").map(encodeURIComponent).join("/") +
        (lines ? "#L" + lines : "")
    : root + "/tree/" + s.commit;
}
// Reserve one slot per kind before filling the remaining space. A large
// Gerber set must not displace the only enclosure or firmware entry point.
const priority = [
  "PCB",
  "Schematic",
  "BOM",
  "Placement",
  "Gerber",
  "Drill",
  "Print",
  "CAD",
  "Assembly",
  "Wiring",
  "Firmware",
] as const satisfies readonly Asset["kind"][];
const limit = 80;

function inventory(files: Asset[]) {
  const grouped = new Map<Asset["kind"], Asset[]>();
  for (const file of files) {
    const group = grouped.get(file.kind);
    if (group) group.push(file);
    else grouped.set(file.kind, [file]);
  }
  const groups = priority
    .map((kind) => grouped.get(kind) ?? [])
    .filter((group) => group.length);
  const kinds = groups.map((group) => group[0].kind);
  const selected =
    files.length <= limit
      ? groups.flat()
      : [
          ...groups.map((group) => group[0]),
          ...groups.flatMap((group) => group.slice(1)),
        ].slice(0, limit);
  return { kinds, selected };
}

export function buildPlan(s: Snapshot, partialTree = false) {
  const { issues, files, ...project } = s;
  const { kinds, selected } = inventory(files);
  const has = (kind: Asset["kind"]) => kinds.includes(kind);
  const missing = [...issues];
  if (files.length > limit)
    missing.push(
      "Showing " +
        limit +
        " of " +
        files.length +
        " recognized project files. Readiness considers all matches in the scanned tree.",
    );
  if (!s.parts.length)
    missing.push(
      "No parts list extracted. Identify the board, peripherals, connections and power supply from the source.",
    );
  if (partialTree) {
    missing.push(
      "Partial tree. File and license coverage is unknown. Check the pinned repository for firmware, enclosure models and PCB assembly files before drawing conclusions.",
    );
  } else {
    if (!has("Firmware"))
      missing.push(
        "No firmware entry point recognized. Confirm the flash procedure.",
      );
    if (!has("CAD") && !has("Print"))
      missing.push(
        "No enclosure model identified. Choose or design a housing if needed.",
      );
    if (!has("PCB") && !has("Gerber"))
      missing.push(
        "No board layout or Gerber files identified. Confirm an off-the-shelf board fits.",
      );
    else if (
      !has("Gerber") ||
      !has("Drill") ||
      !has("Placement") ||
      !has("BOM")
    )
      missing.push(
        "Incomplete PCB handoff. Check Gerbers, drills, placement and component list before fabrication.",
      );
  }
  return {
    ...project,
    files: selected,
    inventory: { partialTree, matched: files.length, kinds },
    missing,
    verification: {
      parts: s.reviewed ? "Source reviewed" : "Unverified",
      files: "Presence only",
      electricalRules: "Not run",
      designRules: "Not run",
      manufacturing: "Not verified",
      physicalBuild: "Not tested",
    },
    url: source(s),
  };
}
export type Plan = ReturnType<typeof buildPlan>;
