import type { Board } from "./design";
import { starterPresets } from "./design";
import { encodeDesign } from "./share";
import { Checks } from "./checks";
import { checkProcess } from "./dfm";
import { fingerprint, type Review } from "./receipts";
import { etchAllowance, processFor, type Fab } from "./fabricators";
import { templateFor } from "./templates";
import type { Original } from "./originals";

// KiCad writes vector regions, not studio grid flashes. Verify the supplied
// release bytes, never regenerate an original or report a studio grid pass.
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
    const limits = processFor(fab, board.d.mask, board.d);
    const rules = templateFor(board.d)?.rules;
    if (rules) {
      // Guaranteed lower bounds come from the checked source reports,
      // not the coarser grid used for an interactive remix.
      for (const [id, value, minimum] of [
        ["copper", rules.min_copper_width_mm, limits.trace],
        ["gaps", rules.min_copper_gap_mm, limits.gap],
      ] as const) {
        const remaining = value * (1 - etchAllowance);
        checks.test(
          id,
          remaining >= minimum,
          "Source rule " +
            value +
            " mm. " +
            remaining.toFixed(4) +
            " mm after the etch allowance.",
          "The " +
            value +
            " mm source rule is too fine for " +
            fab +
            " after the etch allowance.",
        );
      }
    }
    const edge = item.archive?.copperEdge;
    if (edge !== undefined) {
      const limit = limits.edge;
      checks.test(
        "edge",
        edge >= limit,
        "The supplied report places copper at least " +
          edge +
          " mm from the edge on both sides.",
        "This shop needs " + limit + " mm from the copper to the board edge.",
      );
    }
    if (!board.errors.length)
      checks.record(
        "design",
        "passed",
        "The supplied KiCad design has zero DRC errors.",
      );
    if (item.archive?.mask === "Blue" && board.d.mask !== "Blue")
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
