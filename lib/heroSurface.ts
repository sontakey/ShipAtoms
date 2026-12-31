import { gunzipSync } from "fflate";
import { pieces, poses } from "./construction";

// Build transferable vertex buffers on a worker, away from animation frames.
export function surface(compressed: Uint8Array, index: number) {
  const bytes = gunzipSync(compressed);
  if (!bytes.length || bytes.length % 33) throw Error("Invalid hero surface");
  const [extent, span, , , , cell] = poses[index];
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const count = bytes.length / 11;
  const vertices = new Float32Array(count * 8);
  for (let i = 0; i < count; i++) {
    for (let axis = 0; axis < 3; axis++) {
      vertices[i * 8 + axis] =
        (data.getInt16(i * 11 + axis * 2, true) * span) / (1000 * extent);
      vertices[i * 8 + 3 + axis] = data.getInt8(i * 11 + 6 + axis) / 127;
    }
    vertices[i * 8 + 6] = data.getUint8(i * 11 + 9);
    vertices[i * 8 + 7] = data.getUint8(i * 11 + 10) / 255;
  }
  // Barycentric sampling covers the interiors of the large flat faces too.
  // A packed cell key gives each occupied location a single owner.
  const cells = new Map<number, number>();
  for (let i = 0; i < vertices.length; i += 24) {
    const x = vertices[i] / cell,
      y = vertices[i + 1] / cell,
      z = vertices[i + 2] / cell;
    const a = vertices[i + 8] / cell - x,
      b = vertices[i + 9] / cell - y,
      c = vertices[i + 10] / cell - z;
    const d = vertices[i + 16] / cell - x,
      e = vertices[i + 17] / cell - y,
      f = vertices[i + 18] / cell - z;
    const n = Math.max(
      1,
      Math.ceil(
        1.45 *
          Math.sqrt(Math.max(a * a + b * b + c * c, d * d + e * e + f * f)),
      ),
    );
    for (let j = 0; j <= n; j++) {
      const u = j / n;
      for (let k = 0; k <= n - j; k++) {
        const v = k / n;
        const key =
          (64 + Math.round(x + u * a + v * d)) |
          ((64 + Math.round(y + u * b + v * e)) << 7) |
          ((64 + Math.round(z + u * c + v * f)) << 14);
        cells.set(key, vertices[i + 6]);
      }
    }
  }
  const cloud = new Float32Array(pieces * 4);
  // Keep neighbors close in flight. Map slices of the departing device
  // onto consecutive segments of the orbit instead of shuffling the cloud.
  function order(key: number) {
    return 0.69 * (key & 127) + ((key >> 7) & 127) + 0.13 * (key >> 14);
  }
  const keys = [...cells.keys()].sort((a, b) => order(a) - order(b));
  for (let i = 0; i < pieces; i++) {
    const key = keys[Math.floor(((i + 0.5) * keys.length) / pieces)];
    for (let j = 0; j < 3; j++)
      cloud[i * 4 + j] = ((key >> (j * 7)) & 127) - 64;
    cloud[i * 4 + 3] = cells.get(key)!;
  }
  return { vertices, cloud, count, cell };
}
