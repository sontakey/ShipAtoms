import { board, geometry, masks, type Design, type Board } from "./design";
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}
export function compose(d: Design, img?: HTMLImageElement) {
  const g = geometry(d),
    w = g.w * 5,
    h = g.h * 5;
  const ctx = surface(w, h);
  let image;
  if (img) {
    const scale =
      ((d.fit === "Contain" ? Math.min : Math.max)(
        w / img.width,
        h / img.height,
      ) *
        d.scale) /
      100;
    ctx.drawImage(
      img,
      (w - img.width * scale) / 2,
      (h - img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    );
    const pixels = ctx.getImageData(0, 0, w, h).data;
    image = Uint8Array.from({ length: w * h }, (_, k) =>
      Math.round(
        ((pixels[k * 4] * 0.2126 +
          pixels[k * 4 + 1] * 0.7152 +
          pixels[k * 4 + 2] * 0.0722) *
          pixels[k * 4 + 3]) /
          255,
      ),
    );
    ctx.clearRect(0, 0, w, h);
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  let y = (d.y * h) / 100,
    overflow = false,
    min = Infinity;
  for (const [i, line] of [
    d.title,
    d.subtitle,
    ...d.lines.split("\n"),
  ].entries()) {
    if (!line) continue;
    const size = d.size * 5 * (i ? 0.65 : 1);
    ctx.font = "bold " + size + "px Arial";
    const x = (d.x * w) / 100,
      m = ctx.measureText(line);
    if (
      m.width / 2 > Math.min(x, w - x) ||
      y - m.actualBoundingBoxAscent < 0 ||
      y + m.actualBoundingBoxDescent > h
    )
      overflow = true;
    min = Math.min(
      min,
      (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 5,
    );
    ctx.fillText(line, x, y);
    y += size * 1.25;
  }
  const pixels = ctx.getImageData(0, 0, w, h).data;
  const result = board(
    d,
    image,
    Uint8Array.from({ length: w * h }, (_, k) =>
      Number(pixels[k * 4 + 3] >= 110),
    ),
  );
  if (overflow)
    result.errors.push(
      "Text extends beyond the board. Shorten it or move the baseline.",
    );
  if (min < 0.8)
    result.errors.push(
      "Rendered text is " + min.toFixed(2) + " mm tall. Increase to 0.80 mm.",
    );
  return { ...result, min };
}
export function paint(b: Board) {
  const { W, H, d, holes, cells } = b;
  const ctx = surface(W, H),
    map = surface(W, H);
  const frame = ctx.createImageData(W, H),
    material = map.createImageData(W, H);
  const base = parseInt(masks[d.mask as keyof typeof masks].slice(1), 16);
  const rgb = [base >> 16, (base >> 8) & 255, base & 255];
  const metal = d.finish === "ENIG Gold" ? [226, 169, 73] : [189, 198, 204];
  const palette = [
    rgb,
    rgb.map((c) => c + (d.mask === "White" ? -23 : 21)),
    metal,
    d.mask === "White" ? [24, 29, 26] : [246, 247, 240],
    d.light ? [255, 235, 165] : [177, 159, 101],
  ];
  for (let k = 0; k < cells.length; k++) {
    const i = k % W,
      j = Math.floor(k / W),
      x = (i + 0.5) / 5,
      y = (j + 0.5) / 5;
    const e = b.edge(x, y);
    if (e < 0) continue;
    let c = cells[k],
      hole = false;
    for (const p of holes) {
      const dist = Math.hypot(
        Math.max(0, Math.abs(x - p.x) - p.slot / 2),
        y - p.y,
      );
      if (dist < p.r) hole = true;
      if (p.pad && dist < 0.9) c = 2;
    }
    if (hole) continue;
    const t = i / W + (j / H) * 0.47;
    const spec =
      Math.exp(-40 * (t - 0.45) ** 2) + 0.6 * Math.exp(-80 * (t - 1.22) ** 2);
    const glow =
      (c === 2 ? 77 : c === 1 ? 25 : d.mask === "Matte Black" ? 4 : 12) * spec;
    const rim = e < 0.25 ? 40 : c === 1 && cells[k - W] !== 1 ? 13 : 0;
    const grain = ((Math.sin(k * 78.233) * 43758.54) % 1) * 3;
    for (let channel = 0; channel < 3; channel++)
      frame.data[k * 4 + channel] =
        palette[c][channel] + glow + rim + grain - (c === 2 ? 22 : 5);
    frame.data[k * 4 + 3] = 255;
    material.data.set(
      [
        0,
        c === 2 ? 65 : d.mask === "Matte Black" ? 210 : 136,
        c === 2 ? 224 : 12,
        255,
      ],
      k * 4,
    );
  }
  ctx.putImageData(frame, 0, 0);
  map.putImageData(material, 0, 0);
  ctx.canvas.setAttribute("role", "img");
  ctx.canvas.setAttribute(
    "aria-label",
    d.mask +
      " PCB artwork with " +
      d.finish +
      " finish, " +
      b.w +
      " by " +
      b.h +
      " mm",
  );
  return { canvas: ctx.canvas, map: map.canvas };
}
