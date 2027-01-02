import { verifyExport } from "./verifyExport";
import type { JobBoard } from "./gerber";
import type { Batch, Fab } from "./fabricators";

self.onmessage = async ({
  data,
}: MessageEvent<{ board: JobBoard; fab: Fab; batch: Batch }>) => {
  try {
    const result = await verifyExport(data.board, data.fab, data.batch);
    self.postMessage(result, {
      transfer: result.zip ? [result.zip.bytes.buffer] : [],
    });
  } catch {
    self.postMessage(null);
  }
};
