import snapshot from "./catalog-2026-12-25.json";
import directory from "./entities.json";
import { projects, evidence } from "../catalog";
import { updated } from "@/data/catalog.json";
const total = projects.length;
const ready = projects.filter((p) => evidence[p.slug]).length;
const count = (key: string) =>
  projects.filter((p) => p.groups.includes(key)).length;
const method =
  "One record per repository in the ShipAtoms catalog. Groups overlap. Atom-Ready means STEP or STL and license evidence at a recorded revision, with no safety or fit certification. The share is a percentage of unique records. License labels are preserved as recorded.";
const stats = [
  ["catalog", "Unique repositories", total],
  ...["ESP32", "Additive", "MCP", "Design tools"].map((g) => [
    "collection",
    g,
    count(g),
  ]),
  ["evidence", "Atom-Ready", ready],
  ["percent", "Atom-Ready share", Number(((100 * ready) / total).toFixed(2))],
  ...[...new Set(projects.map((p) => p.license))]
    .sort()
    .map((l) => ["license", l, projects.filter((p) => p.license === l).length]),
].map(([metric, label, value]) => ({ metric, label, value }));
const csv = [
  ["catalog_date", "metric", "label", "value", "methodology"],
  ...stats.map((s) => [updated, s.metric, s.label, s.value, method]),
]
  .map((row) =>
    row.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(","),
  )
  .join("\r\n");
const preOrder =
  [
    "# Bits to Atoms | Pre-order review",
    "ShipAtoms · https://shipatoms.com/blog/how-to-order-pcb-from-jlcpcb",
    "Job ______  Revision ______  Reviewer ______  Date ______",
    "Record evidence beside each item. Mark skipped checks with a reason. Any unknown critical item holds release.",
    "## Bits",
    "- [ ] Identify the source commit and assembly variant. Generate all outputs in an empty folder.",
    "- [ ] Compare every required connection with an independent pin map. Record which side of each connector you viewed.",
    "- [ ] Reopen each footprint drawing. Check pin one, pitch and package against the exact part number.",
    "## DFM gate",
    "- [ ] Record the intended process, stack and supplier rule source with date. Review exceptions to ERC and DRC. Attach both reports.",
    "- [ ] Inspect exported Gerbers and drill data in a viewer. Check outline dimensions, slots, hole plating and copper clearances.",
    "- [ ] Match fitted references in BOM and placement files. Resolve duplicates and document exclusions.",
    "- [ ] Verify MPN availability, permitted substitutes, rotation, side and coordinate units against the assembly view.",
    "- [ ] Test mating hardware and cable travel against the enclosure. Escalate safety questions to a qualified reviewer.",
    "## Atoms",
    "- [ ] Identify who may receive the files. Review the exact archive before any disclosure.",
    "- [ ] Compare the supplier preview with the local release. Confirm quantity, costs including packing and shipping, and the inspection plan.",
    "- [ ] Assign unit or lot identifiers to the source revision. Define the rejection test for the first article.",
    "Decision ______  Open questions ______  Owner ______",
    "Stop here. An authorized person makes the purchase decision separately.",
  ].join("\n\n") + "\n";
const enclosure =
  [
    "# Enclosure fit record",
    "ShipAtoms · https://shipatoms.com/blog/3d-printed-enclosure",
    "Board revision ______  CAD revision ______  Units ______",
    "Material ______  Orientation ______  Machine and slicer profile ______",
    "## Before the print",
    "- [ ] Mark the origin, axis directions and board support plane on the drawing.",
    "- [ ] Record the board envelope, mounting centers, pin protrusion and tallest component.",
    "- [ ] Measure the plug shoulder and cable exit, including the path needed to disconnect it.",
    "- [ ] Record gaps as per-side or total. Calculate the narrowest pocket minus the largest mating part.",
    "- [ ] For threaded joints, attach the insert drawing and check the thinnest remaining wall, screw reach and driver path.",
    "## Coupon log",
    "| Feature | CAD target | Measured | Pass criterion | Next change |",
    "| --- | --- | --- | --- | --- |",
    "| Port section | | | | |",
    "| Lid or clip | | | | |",
    "| Mounting boss | | | | |",
    "## Assembly check with power disconnected",
    "- [ ] Compare plug seating outside the case, in the base and under the lid.",
    "- [ ] Check for rocking, trapped wires, button access and an unobstructed release path.",
    "- [ ] Repeat the agreed service cycle. Photograph damage and record failures.",
    "- [ ] Archive the exact parameters, working profile and part identifier. State any untested environmental or safety requirements.",
    "Reviewer ______  Next revision ______  Disposition ______",
  ]
    .join("\n\n")
    .replaceAll("|\n\n|", "|\n|") + "\n";
export const downloads = [
  {
    key: "snapshot",
    file: "catalog-2026-12-25.json",
    name: "Repository and file evidence, 25 Dec 2026",
    body: JSON.stringify(snapshot, null, 2) + "\n",
  },
  {
    key: "entities",
    file: "article-entities.json",
    name: "Field note tools and sources by article",
    body: JSON.stringify(directory, null, 2) + "\n",
  },
  {
    key: "pre-order",
    file: "pre-order.md",
    name: "Bits to Atoms pre-order checklist",
    body: preOrder,
  },
  {
    key: "enclosure",
    file: "enclosure-fit.md",
    name: "Enclosure fit record",
    body: enclosure,
  },
  {
    key: "catalog",
    file: "catalog-stats.csv",
    name: "Hardware catalog statistics",
    body: csv,
  },
  {
    key: "json",
    file: "catalog-stats.json",
    name: "Hardware catalog statistics",
    body: JSON.stringify({ updated, method, stats }, null, 2),
  },
].map((d) => ({
  ...d,
  href: "/blog/downloads/" + d.file,
  format: d.file.split(".")[1].toUpperCase(),
}));
