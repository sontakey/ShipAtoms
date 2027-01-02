import { Checks } from "./checks";
import { checkProcess } from "./dfm";
import type { Batch, Fab } from "./fabricators";
import { archive, type JobBoard } from "./gerber";
import { fingerprint, type Review } from "./receipts";
import { inspectArchive } from "./validate";

// A failed design never reaches the CAM writer. A failed readback or an
// unavailable digest never reaches the download button.
export async function verifyExport(
  board: JobBoard,
  fab: Fab,
  batch?: Batch,
): Promise<Review> {
  const preflight = new Checks();
  checkProcess(preflight, board, fab);
  if (preflight.failed)
    return {
      checks: preflight.list(
        "Fix the design or profile first. No ZIP was generated.",
      ),
    };
  let bytes: Uint8Array<ArrayBuffer>, checks: Checks;
  try {
    bytes = new Uint8Array(archive(board, fab, batch));
    checks = inspectArchive(bytes, board, fab, batch);
  } catch {
    preflight.record(
      "package",
      "failed",
      "Could not generate or inspect the ZIP. Try a simpler image or retry.",
    );
    return { checks: preflight.list("ZIP inspection stopped.") };
  }
  if (!checks.readyToHash) {
    checks.skip("hash", "Only a verified ZIP gets a fingerprint.");
    return { checks: checks.list() };
  }
  try {
    const sha256 = await fingerprint(bytes);
    checks.record(
      "hash",
      "passed",
      "SHA-256 calculated on the complete download.",
    );
    return { checks: checks.list(), zip: { bytes, sha256 } };
  } catch {
    checks.skip(
      "hash",
      "SHA-256 is unavailable. Use HTTPS in a current browser to export.",
    );
    return { checks: checks.list() };
  }
}
