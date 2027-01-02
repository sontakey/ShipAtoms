import type { Board } from "./design";
import { starterPresets } from "./design";
import { encodeDesign } from "./share";
import { Checks } from "./checks";
import { checkProcess } from "./dfm";
import { fingerprint, type Review } from "./receipts";
import type { Fab } from "./fabricators";
import type { Original } from "./originals";

// KiCad writes vector regions, not studio grid flashes. Verify the supplied
// release bytes, never regenerate a landmark or report a studio grid pass.
export async function reviewOriginal(
  item: Original,
  board: Board,
  fab: Fab,
  bytes: Uint8Array<ArrayBuffer>,
): Promise<Review> {
  const checks = new Checks();
  const sha256 = await fingerprint(bytes);
  const matches =
    item.archive?.sha256 === sha256 &&
    encodeDesign(board.d) === encodeDesign(starterPresets[item.starter]);
  if (matches) {
    checkProcess(checks, board, fab);
    if (!board.errors.length)
      checks.record(
        "design",
        "passed",
        "The supplied KiCad design has zero DRC errors.",
      );
    if (item.archive?.mask === "Blue")
      checks.record(
        "package",
        "warning",
        "The original KiCad job specifies blue. Request matte black on the quote.",
      );
    else
      checks.record(
        "package",
        "passed",
        "Original KiCad files for " + item.name + ".",
      );
  }
  checks.test(
    "hash",
    matches,
    "SHA-256 matches the supplied KiCad archive.",
    "The original ZIP does not match this design. Reload and try again.",
  );
  return {
    checks: checks.list(
      "Studio grid checks only run on edited or generated designs.",
    ),
    zip: matches && !checks.failed ? { bytes, sha256 } : undefined,
  };
}
