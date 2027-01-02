import { useEffect, useMemo, useState } from "react";
import { starterPresets } from "@/lib/pcb-art-studio/design";
import { previewQueue, type PreviewFrame } from "@/lib/pcb-art-studio/preview";
import type { Print } from "@/lib/pcb-art-studio/prints";

export function usePlate(
  work: Print,
  mode: "board" | "card" | "files",
  wideMargin = false,
) {
  const [queue] = useState(previewQueue);
  const [frame, setFrame] = useState<PreviewFrame>();
  const [error, fail] = useState(false);
  const draft = useMemo(
    () => ({
      design: { ...starterPresets[work.item.starter], wideMargin },
    }),
    [work.item.starter, wideMargin],
  );
  useEffect(() => {
    fail(false);
    const cancel = queue.request(draft, mode, setFrame, () => fail(true));
    return () => {
      cancel();
      queue.dispose();
    };
  }, [draft, mode, queue]);
  return { frame: frame?.draft === draft ? frame : undefined, error };
}
