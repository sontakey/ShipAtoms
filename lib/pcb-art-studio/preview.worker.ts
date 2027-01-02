import { inspectPreview, type PlacementReview } from "./dfm";
import type { Fab } from "./fabricators";
import { hasText } from "./templates";
import { compose, type Draft } from "./artwork";
import { studioFont } from "./render";
import {
  boardToSpec,
  surface,
  textureDensity,
  type PlateMaps,
} from "./surface";

export type PreviewJob = {
  draft: Draft;
  fab?: Fab;
  mode: "board" | "card" | "files";
};
export type PreparedPreview = {
  board: Omit<ReturnType<typeof compose>, "edge">;
  maps?: PlateMaps;
  review?: PlacementReview;
};

// Keep the CAM rasterization and Sobel passes off the interaction thread.
// Transfer the result buffers once. The source art remains with the editor.
self.onmessage = async ({
  data: { draft, mode, fab },
}: MessageEvent<PreviewJob>) => {
  try {
    const font = hasText(draft.design) ? await studioFont() : undefined;
    const b = compose(draft, font);
    const review = fab ? inspectPreview(b, fab) : undefined;
    let maps: PlateMaps | undefined;
    // Order panels need the exact plate but never upload WebGL textures.
    if (mode !== "files") {
      const spec = boardToSpec(b);
      maps = [
        surface(spec, false, textureDensity(spec, false, mode === "card")),
        surface(spec, true, textureDensity(spec, true, mode === "card")),
      ];
    }
    const { edge: _, ...board } = b;
    const transfers: Transferable[] = [
      board.cells.buffer,
      board.backCells.buffer,
    ];
    if (board.backInk) transfers.push(board.backInk.buffer as ArrayBuffer);
    for (const m of maps ?? []) {
      for (const a of [m.rgb, m.properties, m.normal, m.glow])
        if (a) transfers.push(a.buffer);
    }
    self.postMessage({ board, maps, review } satisfies PreparedPreview, {
      transfer: transfers,
    });
  } catch {
    self.postMessage(null);
  }
};
