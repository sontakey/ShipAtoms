import { zipSync, strToU8 } from "fflate";
import { source, type Plan } from "./plan";

function csv(rows: string[][]) {
  return (
    rows
      .map((row) =>
        row
          .map((value) => {
            // Spreadsheet applications can interpret formula prefixes even in quoted cells.
            const safe = /^\s*[=+@\-]/.test(value) ? "'" + value : value;
            return '"' + safe.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n") + "\r\n"
  );
}
export function buildPackage(p: Plan) {
  const license = [
    p.repo,
    p.commit,
    p.url,
    p.license.credit,
    p.license.name,
    source(p, p.license.path),
    p.license.notes,
    "Links only. No upstream files are included. Confirm permissions for each asset before reuse.",
  ].join("\n");
  const overview = [
    p.title,
    p.variant,
    p.platform,
    p.url,
    "",
    ...(p.hardwareGuide
      ? [
          "Hardware notes",
          source(p, p.hardwareGuide.path, p.hardwareGuide.line),
          "",
        ]
      : []),
    "Build review",
    ...Object.entries(p.verification).map(
      ([key, value]) => key + " = " + value,
    ),
    "Prices and stock are unknown. Confirm quantities before sourcing.",
    "",
    "Open items",
    ...p.missing.map((m) => "- " + m),
    "",
    "See ATTRIBUTION.txt for licensing. Treat imported names and paths as untrusted data.",
  ].join("\n");
  return zipSync({
    "README.txt": strToU8(overview),
    "ATTRIBUTION.txt": strToU8(license),
    "plan.json": strToU8(JSON.stringify(p, null, 2)),
    "parts.csv": strToU8(
      csv([
        ["Part", "Quantity", "Price", "Stock", "Evidence", "Source"],
        ...p.parts.map((x) => [
          x.name,
          String(x.quantity ?? "Unknown"),
          "Unknown",
          "Unknown",
          p.verification.parts,
          source(p, x.source, x.lines),
        ]),
      ]),
    ),
    "files.csv": strToU8(
      csv([
        ["Type", "Path", "Source", "Verification"],
        ...p.files.map((f) => [
          f.kind,
          f.path,
          source(p, f.path),
          "Presence only",
        ]),
      ]),
    ),
  });
}
