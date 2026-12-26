// Render the original Blender plates using the same bitmap font as the WebGPU shader.
import sharp from "sharp";
import { screen, plate } from "./letterpress.mjs";
for (const name of ["layers", "silicon", "body", "insert"]) {
  const {
    data,
    info: { width, height },
  } = await sharp(".cache/" + name + ".png")
    .flatten({ background: "#000" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) {
    const x = i % width,
      y = Math.floor(i / width);
    const fade = Math.min(
      1,
      x / 105,
      (width - x) / 105,
      y / 58,
      (height - y) / 58,
    );
    data[i] = Math.max(0, Math.min(255, (data[i] - 10) * 1.72 * fade));
  }
  await plate(
    "public/" + name,
    await screen(data, width, height),
    width,
    height,
  );
}
