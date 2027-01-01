import { type Shot, type XYZ, ease } from "./motionCamera";
import {
  type Point,
  bone,
  ice,
  wrap,
  tau,
  stroke,
  glow,
  curve,
  spark,
  bell,
} from "./motionPaint";
const { sin, cos, abs } = Math;

// Rows of independently addressable pixels. Distant ridges move slowly,
// reflections break across the water and a paper glider catches the wind.
function mural(q: Shot) {
  const { a, t, c, scene, key, edge } = q;
  const sky = [
    "#364579",
    "#475183",
    "#68588a",
    "#975c8e",
    "#d37389",
    "#ed876f",
    "#ffa06b",
    "#ffb66d",
  ];
  const v = q.v * tau;
  const sun = 0.5 + 0.24 * sin(a + v);
  const night = scene.variant === 1 || scene.seed % 4 === 2;
  const aurora = !night && scene.seed % 3 === 0;
  const alt = [
    "#222857",
    "#2b386c",
    "#344c81",
    "#485694",
    "#675499",
    "#9768a0",
    "#cb77a2",
    "#ff9895",
  ];
  const cols = 78,
    rows = 34;
  const p = (u: number, h: number) =>
    q.project((u - 0.5) * 4.75, 2.597 - h * 2.032, -0.176);
  const scan = wrap(t * 3 + q.v);
  const palette = new Map<string, Path2D>();
  for (let i = 0; i < cols; i++) {
    const u = (i + 0.5) / cols;
    const hill =
      0.557 +
      0.074 * sin(13 * u + a + v) +
      0.092 * cos(6 * u - a) +
      0.046 * sin(30 * u + a);
    const near =
      0.632 + 0.052 * sin(19 * u + 2 * a) + 0.057 * sin(8 * u - a * 2 + v);
    const sunX = (u - sun) * 2.2;
    for (let j = 0; j < rows; j++) {
      const h = (j + 0.5) / rows;
      let color = sky[Math.min(7, Math.floor(h * 12))];
      if (j < 9 && q.rand(i * rows + j) > 0.977) color = ice;
      if (sunX * sunX + (h - 0.344) ** 2 < 0.042 && (j < 12 || j % 3))
        color = "#fff2a2";
      if (h > hill) color = "#43477b";
      if (h > near) color = "#25385c";
      if (h > 0.712) {
        color = j % 2 === 0 ? "#1c6581" : "#298192";
        const ripple = sin(i * 0.36 + j * 4 + a * 5 + v) * 0.06;
        if (
          abs(sunX + ripple) <
          0.24 - 0.116 * (h - 0.71) + 0.07 * sin(j * 2.14 + a * 3)
        )
          color = j % 2 ? "#ffbf6d" : "#ffe49b";
        else if (cos(i * 0.51 + j * 4 + a * 6) > 0.76) color = key;
      }
      if (night) {
        const window = Math.floor(wrap(u + t) * 22);
        const roof = 0.43 + 0.41 * q.rand(800 + window);
        color = alt[Math.min(7, Math.floor(h * 11))];
        if (j < 14 && q.rand(i * rows + j) > 0.954) color = bone;
        if (sunX * sunX + (h - 0.327) ** 2 < 0.041) color = "#ffe68a";
        if (h > roof) {
          const k = Math.floor(wrap(u + t) * cols);
          color = window % 2 ? "#162643" : "#20395c";
          if (k % 3 && j % 2 === 0 && q.rand(k + j * 61) > 0.51)
            color = k % 4 ? edge : key;
        }
        if (h > 0.87) color = "#16253b";
        if (h > 0.93 && Math.floor(wrap(u + t * 2) * 20) % 2 === 0)
          color = "#75c8dc";
      } else if (aurora && h < hill) {
        const k = sin(7 * u + a) * 0.102 + 0.24 + 0.08 * cos(19 * u + a * 2);
        color =
          abs(h - k) < 0.072
            ? key
            : abs(h - k) < 0.131
              ? "#3db59b"
              : alt[Math.min(4, Math.floor(h * 7))];
        if (j < 6 && q.rand(300 + i * rows + j) > 0.951) color = bone;
      }
      const [x, y] = p(u, h);
      let path = palette.get(color);
      if (!path) {
        path = new Path2D();
        palette.set(color, path);
      }
      path.rect(x - 2.49, y - 2.47, 4.99, 4.95);
    }
  }
  for (const [ink, path] of palette) {
    c.fillStyle = ink;
    c.globalAlpha = 0.96;
    c.fill(path);
  }
  glow(c, p(sun, 0.325), 66, aurora ? key : "#ffb674", 0.39);
  const screen = q.active("scan");
  stroke(c, [p(scan, 0.014), p(scan, 0.987)], bone, 2.22, 0.76 * screen);
  // The gliders lift just after the corresponding input lights up.
  const press = (i: number, delay = 0) =>
    bell((wrap(3 * (t - delay) - i / 3) - 0.5) * 5);
  for (let k = 0; k < 3; k++) {
    const x = wrap(t + q.rand(52 + k)),
      h =
        0.173 +
        0.048 * k +
        0.029 * sin(3 * a + k) -
        (scene.variant === 1 ? 0.083 * press(k, 0.018) : 0);
    const flap = 0.032 + 0.029 * cos(a * 6 + k);
    const opacity = ease(Math.min(x, 1 - x) * 15);
    if (night) {
      const pts = [
        p(x - 0.045, h - 0.052),
        p(x + 0.047, h),
        p(x - 0.045, h + 0.052),
        p(x - 0.027, h),
        p(x - 0.045, h - 0.052),
      ];
      stroke(c, pts, bone, 1.28, opacity, k === 1 ? key : edge);
      stroke(
        c,
        [p(x - 0.047, h), p(x - 0.094 - flap, h)],
        bone,
        1.8,
        opacity * 0.74,
      );
    } else
      stroke(
        c,
        [p(x - 0.03, h - flap), p(x, h), p(x + 0.03, h - flap)],
        bone,
        2.46,
        opacity,
      );
  }
  for (let j = 0; j < 30; j++) {
    const i = j % 10,
      row = Math.floor(j / 10);
    const x = (i - 4.5) * 0.324,
      z = 0.711 + row * 0.344;
    const strength = bell((wrap(3 * t + q.rand(j + 320)) - 0.5) * 8.54);
    const side = (dx: number, dz: number): Point =>
      q.project(x + dx, 0.374, z + dz);
    const color = j % 3 ? key : edge;
    stroke(
      c,
      [
        side(-0.127, -0.117),
        side(0.127, -0.117),
        side(0.127, 0.117),
        side(-0.127, 0.117),
        side(-0.127, -0.117),
      ],
      color,
      1.1,
      0.84 * strength,
      color,
    );
    glow(c, side(0, 0), 25, color, 0.64 * strength);
  }
  const buttons = q.has("press");
  if (buttons)
    for (let i = 0; i < 3; i++) {
      const pt: XYZ = [2.014 + 0.489 * i, 0.432, 0.817 + (i % 2) * 0.411];
      const intensity = press(i);
      q.arc(pt, 0.201, i ? edge : key, intensity, 3.5);
      glow(c, q.p(pt), 39, i ? edge : key, intensity * 0.77);
    }
  q.pin(
    buttons ? [-2.591, 0.759, 1.131] : [-2.163, 1.81, -0.176],
    buttons ? "Input" : "Rows",
  );
  q.pin([2.101, 1.299, -0.176], "Pixels", true);
  return (u: number) =>
    0.48 * sin(8 * tau * u + v) +
    0.26 * sin(13 * tau * u) +
    0.21 * cos(tau * 33 * u);
}

function page(q: Shot) {
  const { c, t, a, scene, edge } = q;
  const black = "#192e37",
    charcoal = "#385057",
    paper = "#dcd8bc";
  const p = (x: number, y: number) => q.project(x, 1.582 + y, -0.166);
  const phase = wrap(t * 2 + 0.12),
    scan = ease(phase * 1.27);
  const flip = phase > 0.875 ? 1 - ease((phase - 0.875) * 8) : 1;
  const left = scene.variant === 3;
  const order = left ? -1 : 1;
  const drawing = (u: number, h: number) => p(order * (1.219 + 0.997 * u), h);
  const line = (u: number, v: number, h: number, amount: number) =>
    stroke(c, [p(u, h), p(v, h)], black, 1.29, amount);
  const article = left ? 0.091 : -2.232;
  q.print(
    [article, 2.281, -0.166],
    Array.from(scene.name).slice(0, 19).join(""),
    0.239,
    2.136,
    black,
  );
  line(article, article + 2.103, 0.506, 0.92);
  for (let j = 0; j < 10; j++) {
    const width = (j === 4 || j === 9 ? 0.986 : 1.676) + q.rand(718 + j) * 0.39;
    const y = 0.379 - j * 0.133;
    const g = ease((scan * 1.49 - j * 0.101) * 9 + 0.35);
    line(article, article + width, y, 0.54);
    stroke(
      c,
      [p(article, y), p(article + width * g, y)],
      black,
      2.67,
      0.87 * flip,
    );
  }
  const x = 0.428 * sin(a + q.v * 6);
  const sun = curve(80, (u) =>
    drawing(x + 0.278 * cos(tau * u), 0.472 + 0.278 * sin(tau * u)),
  );
  stroke(c, sun, black, 1.49, 0.94, "#ad6246");
  for (let j = 0; j < 4; j++) {
    const contour = (u: number) =>
      drawing(
        u,
        0.19 -
          0.187 * j +
          0.19 * sin((4 + (scene.seed % 3)) * u + a + j * 4 + q.v * 6) +
          0.087 * sin(u * 8 + j + 0.44 * cos(a)) +
          0.028 * sin(u * 34),
      );
    const pts = curve(112, (v) => contour(v * 2 - 1));
    pts.push(drawing(1, -0.707), drawing(-1, -0.707));
    stroke(
      c,
      pts,
      black,
      1.41,
      0.98,
      [paper, "#a3a894", "#637977", charcoal][j],
    );
    for (let k = 0; k < 68; k++) {
      const s = k / 34 - 1;
      const start = contour(s);
      stroke(
        c,
        [start, [start[0] - 1.67, start[1] + 4 + 5 * q.rand(k + j * 4)]],
        black,
        0.6,
        0.55,
      );
    }
  }
  for (let k = 0; k < 8; k++) {
    const y = -0.747 - k * 0.024;
    stroke(
      c,
      [drawing(-0.988, y), drawing(0.995, y)],
      black,
      k % 2 ? 0.84 : 1.11,
      0.73,
    );
  }
  const cursor = article + 2.118 * scan;
  stroke(c, [p(cursor, -0.904), p(cursor, 0.446)], black, 1.46, 0.58 * flip);
  for (let i = 0; i < 2; i++) {
    const pt: XYZ = [-2.813, 0.399, 0.68 + 0.782 * i];
    q.arc(pt, 0.181, edge, 0.86, 2.4);
    glow(c, q.p(pt), 26, edge, 0.49 + 0.41 * sin(4 * a + i));
  }
  q.pin([-2.097, 1.599, -0.166], left ? "Ink" : "Text");
  q.pin([2.122, 1.465, -0.166], left ? "Text" : "Ink", true);
  return (u: number) => 0.35 + 0.42 * Math.sign(sin(u * tau * 23 + q.v));
}

function clock(q: Shot) {
  const { c, a, t, key, edge } = q;
  const center = (x: number, y: number) => q.project(x, 1.582 + y, -0.171);
  const face = (r: number, angle: number) =>
    center(r * sin(angle), r * cos(angle));
  for (let k = 0; k < 4; k++) {
    const path = curve(90, (u) => face(0.877 + 0.037 * k, tau * u));
    stroke(
      c,
      path,
      k === 3 ? key : ice,
      k === 3 ? 1.88 : 1,
      k === 3 ? 0.88 : 0.38,
    );
  }
  for (let j = 0; j < 60; j++) {
    const angle = (tau * j) / 60;
    stroke(
      c,
      [face(j % 5 === 0 ? 0.693 : 0.769, angle), face(0.85, angle)],
      j % 5 === 0 ? edge : key,
      j % 5 === 0 ? 3.86 : 1.32,
      0.92,
    );
  }
  for (const side of [-1, 1]) {
    const cx = side * 1.703;
    for (let i = 0; i < 19; i++) {
      const anchor = cx + (i - 9) * 0.044;
      const r =
        0.176 + 0.368 * (0.5 + 0.5 * cos(a * 4 + i * 0.326 + side + q.v * 5));
      stroke(
        c,
        [center(anchor, r), center(anchor, -r)],
        i % 3 ? key : ice,
        1.87,
        0.31 + 0.55 * bell((i - 9) * 0.126),
      );
    }
    glow(c, center(cx, 0), 57, key, 0.18);
  }
  for (const [angle, r, width, color] of [
    [q.v * tau, 0.464, 6.78, key],
    [q.v * 3 + 1.49, 0.684, 4.57, bone],
    [a, 0.806, 2.31, edge],
  ] as const) {
    stroke(c, [face(-0.091, angle), face(r, angle)], color, width, 0.98);
    glow(c, face(r, angle), 19, color, 0.44);
  }
  spark(c, center(0, 0), edge, 5.34);
  for (let j = 0; j < 12; j++) {
    const pt: XYZ = [(j - 5.5) * 0.388, 0.495, 1.08];
    const intensity = bell((wrap(t - j / 12 + 0.5) - 0.5) * 19);
    q.arc(pt, 0.157, key, intensity, 3.5);
    glow(c, q.p(pt), 37, key, intensity);
  }
  q.pin([-0.883, 1.98, -0.171], "Dial");
  q.pin([1.77, 1.5, -0.171], "Refresh", true);
  return (u: number) => bell((wrap(12 * u) - 0.5) * 7) - 0.29;
}
export function display(q: Shot) {
  if (q.has("clock")) return clock(q);
  if (q.has("text")) return page(q);
  return mural(q);
}
