import { archive } from "./gerber";
import { validateArchive } from "./validate";
import type { Board } from "./design";

self.onmessage = (event: MessageEvent<Omit<Board, "edge">>) => {
  try {
    const bytes = archive(event.data);
    validateArchive(bytes, event.data);
    self.postMessage({ bytes }, { transfer: [bytes.buffer] });
  } catch (error) {
    self.postMessage({
      error:
        error instanceof Error ? error.message : "Gerber verification failed.",
    });
  }
};
