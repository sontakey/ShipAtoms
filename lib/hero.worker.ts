import { devices } from "./construction";
import { surface } from "./heroSurface";

self.onmessage = async ({ data: index }: MessageEvent<number>) => {
  try {
    const [slug] = devices[index];
    const response = await fetch("/models/bricks/" + slug + ".bin");
    if (!response.ok) throw Error(slug);
    const buffers = surface(
      new Uint8Array(await response.arrayBuffer()),
      index,
    );
    self.postMessage(buffers, {
      transfer: [buffers.vertices.buffer, buffers.cloud.buffer],
    });
  } catch {
    self.postMessage(null);
  }
};
