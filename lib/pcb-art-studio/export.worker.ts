import { verifyExport } from "./verifyExport";
import type { JobBoard } from "./gerber";
import type { Fab } from "./fabricators";

self.onmessage = async ({
  data,
}: MessageEvent<{ board: JobBoard; fab: Fab }>) => {
  try {
    const result = await verifyExport(data.board, data.fab);
    self.postMessage(result, {
      transfer: result.zip ? [result.zip.bytes.buffer] : [],
    });
  } catch {
    self.postMessage(null);
  }
};
