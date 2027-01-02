import { compose, type Draft } from "./artwork";
import { studioFont } from "./render";
import {
  boardToSpec,
  surface,
  textureDensity,
  type PlateMaps,
} from "./surface";

export type PreviewJob = { draft: Draft; mode: "board" | "card" | "files" };
export type PreparedPreview = {
  board: Omit<ReturnType<typeof compose>, "edge">;
  maps?: PlateMaps;
};

// Keep the CAM rasterization and Sobel passes off the interaction thread.
// Transfer the result buffers once. The source art remains with the editor.
self.onmessage = async ({
  data: { draft, mode },
}: MessageEvent<PreviewJob>) => {
  try {
    const { title, subtitle, lines } = draft.design;
    const font = title || subtitle || lines ? await studioFont() : undefined;
    const b = compose(draft, font);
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
    const transfers: Transferable[] = [board.cells.buffer];
    if (board.backInk) transfers.push(board.backInk.buffer as ArrayBuffer);
    for (const m of maps ?? []) {
      for (const a of [m.rgb, m.properties, m.normal, m.glow])
        if (a) transfers.push(a.buffer);
    }
    self.postMessage({ board, maps } satisfies PreparedPreview, {
      transfer: transfers,
    });
  } catch {
    self.postMessage(null);
  }
};
