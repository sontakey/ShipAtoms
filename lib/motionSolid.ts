import { type Shot, type XYZ } from "./motionCamera";
import { type Point, stroke, fade, bell, gradient } from "./motionPaint";
const { sin, cos, hypot } = Math;

// Project three visible faces of an axis-aligned part with a fixed key light.
export function block(
  q: Shot,
  [x, y, z]: XYZ,
  [w, h, d]: XYZ,
  colors: string[],
  alpha = 1,
) {
  const X = w / 2,
    Y = h / 2,
    Z = d / 2;
  const p = (a: number, b: number, k: number) =>
    q.project(x + a * X, y + b * Y, z + k * Z);
  const face = (points: Point[], color: string) =>
    stroke(q.c, [...points, points[0]], color, 0.64, alpha, color);
  const s = q.spin < 0 ? -1 : 1;
  face([p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], colors[0]);
  face([p(s, -1, 1), p(s, -1, -1), p(s, 1, -1), p(s, 1, 1)], colors[1]);
  face([p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1)], colors[2]);
}
export const steel = ["#3d555d", "#1e323d", "#a2b8c3"];
export const bronze = ["#bd7341", "#723521", "#ffc789"];
export const marine = ["#227a79", "#14444d", "#73d7bf"];

// Light a surface of stacked cross sections. Crossing the silhouette flips
// the normal and darkens the inside of an open vessel. Subpixel edge strokes
// seal the seams between adjacent projected facets.
export function shell(
  q: Shot,
  profile: (u: number, v: number) => XYZ,
  rows: number,
  cols: number,
  tint: number,
  opacity = 1,
  bands = false,
) {
  const { c } = q;
  const palette = [
    [28, 176, 157],
    [228, 120, 52],
    [43, 157, 204],
    [213, 176, 96],
    [190, 88, 110],
    [130, 176, 100],
  ];
  const grid = Array.from({ length: rows + 1 }, (_, j) =>
    Array.from({ length: cols + 1 }, (_, i) => profile(i / cols, j / rows)),
  );
  const uv = grid.map((row) => row.map((p) => q.p(p)));
  const [sa, ca, ce, se] = [sin(q.spin), cos(q.spin), cos(q.tilt), sin(q.tilt)];
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < rows; j++) {
      const rgb =
        palette[(tint + (bands ? 3 * Math.floor(j / 6) : 0)) % palette.length];
      for (let i = 0; i < cols; i++) {
        const [x, y, z] = grid[j][i],
          p = grid[j][i + 1],
          b = grid[j + 1][i];
        const dx = p[0] - x,
          dy = p[1] - y,
          dz = p[2] - z;
        const ex = b[0] - x,
          ey = b[1] - y,
          ez = b[2] - z;
        const nx = dz * ey - dy * ez,
          ny = dx * ez - dz * ex,
          nz = dy * ex - dx * ey,
          scale = hypot(nx, ny, nz) || 1;
        const facing = ((nx * sa + nz * ca) * ce + ny * se) / scale;
        if (facing > 0 !== Boolean(pass)) continue;
        const lit = (-0.5 * nx + 0.69 * ny + 0.546 * nz) / scale;
        const rim = 1 - Math.abs(facing);
        const diffuse = pass
          ? 0.42 + 0.59 * fade(0.49 + 0.62 * lit)
          : 0.22 + 0.22 * fade(-lit);
        const spec = pass ? 66 * bell(5 * (lit - 0.73)) + 52 * rim ** 3 : 3;
        const color =
          "rgb(" +
          rgb.map((k) => Math.round(k * diffuse + spec)).join(",") +
          ")";
        const a = uv[j][i],
          b2 = uv[j + 1][i];
        stroke(
          c,
          [a, uv[j][i + 1], uv[j + 1][i + 1], b2, a],
          color,
          0.83,
          opacity,
          color,
        );
        if (pass)
          stroke(
            c,
            [b2, uv[j + 1][i + 1]],
            "#cdfded",
            0.83,
            opacity * (j % 3 === 0 ? 0.5 : 0.21),
          );
      }
    }
  }
}

export function shaft(
  q: Shot,
  start: XYZ,
  end: XYZ,
  r: number,
  finish: string[],
) {
  const a = q.p(start),
    b = q.p(end);
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    k = (r * q.unit) / (hypot(dx, dy) || 1);
  const gradientAxis: Point = [-dy * k, dx * k];
  const from: Point = [a[0] - gradientAxis[0], a[1] - gradientAxis[1]];
  const to: Point = [a[0] + gradientAxis[0], a[1] + gradientAxis[1]];
  stroke(
    q.c,
    [a, b],
    gradient(q.c, from, to, [
      finish[1],
      finish[0],
      finish[2],
      finish[0],
      finish[1],
    ]),
    2 * r * q.unit,
  );
}
