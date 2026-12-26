import { initialize, layer, type Frame } from "./renderer";
type Request =
  | { target: OffscreenCanvas; ratio: number }
  | { dispose: true }
  | { w: number; h: number }
  | { frame: Frame; mode: number };
let surface: ReturnType<typeof layer>;
self.onmessage = async ({ data }: MessageEvent<Request>) => {
  if ("target" in data) {
    try {
      const { driver, backend } = await initialize(
        data.target,
        false,
        data.ratio,
      );
      surface = layer(driver);
      self.postMessage({ backend });
    } catch {
      self.postMessage({ error: "Worker graphics context unavailable" });
    }
  } else if ("dispose" in data) {
    surface.dispose();
    self.postMessage({ closed: true });
  } else if ("w" in data) surface.resize(data.w, data.h);
  else self.postMessage(surface.draw(data.frame, data.mode));
};
