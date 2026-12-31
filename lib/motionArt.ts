// A single, time-addressable frame function for the player, posters and exports.
// Everything lives in a 960 × 540 drawing plane. No hardware models or recorded data.
export const subjects = [
  "voice",
  "spectrum",
  "stream",
  "pixels",
  "profile",
  "layers",
  "traces",
  "radio",
  "orbit",
  "joints",
  "scope",
  "bits",
  "wake",
  "mesh",
] as const;
export type Subject = (typeof subjects)[number];
export type Illustration = {
  subject: Subject;
  name: string;
  label: string;
  seed: number;
};
export const duration = 8;

type Context = CanvasRenderingContext2D;
type Point = [number, number];
type Paint = string | CanvasGradient;
const { sin, cos, PI, exp, pow } = Math;
const tau = PI * 2;
const mint = "#95ffca",
  ice = "#7ce1ff",
  ember = "#ffab70",
  bone = "#edfdf5";
const wrap = (n: number) => n - Math.floor(n);
const bell = (x: number) => exp(-x * x);
const fade = (n: number) => Math.min(1, Math.max(0, n));

function stroke(
  c: Context,
  points: Point[],
  color: Paint,
  width = 1,
  alpha = 1,
  fill?: Paint,
) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.globalAlpha = alpha;
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function dot(c: Context, [x, y]: Point, r: number, color: Paint, alpha = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = color;
  c.globalAlpha = alpha;
  c.fill();
}

function glow(c: Context, p: Point, radius: number, color: string, alpha = 1) {
  const [x, y] = p;
  const light = c.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(0.32, color + "52");
  light.addColorStop(1, color + "00");
  dot(c, p, radius, light, alpha);
}

function spark(c: Context, p: Point, color: string, size = 5) {
  glow(c, p, size * 7, color, 0.47);
  dot(c, p, size, color);
  dot(c, p, size * 0.48, bone);
}

function curve(count: number, at: (u: number) => Point): Point[] {
  return Array.from({ length: count + 1 }, (_, i) => at(i / count));
}

function ring(
  c: Context,
  [x, y]: Point,
  r: number,
  aspect: number,
  color: Paint,
  width = 1,
  alpha = 1,
) {
  c.beginPath();
  c.ellipse(x, y, r, r * aspect, 0, 0, tau);
  c.strokeStyle = color;
  c.globalAlpha = alpha;
  c.lineWidth = width;
  c.stroke();
}

function gradient(c: Context, from: Point, to: Point, colors: string[]) {
  const g = c.createLinearGradient(...from, ...to);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function background(c: Context, tint: string) {
  c.fillStyle = "#071316";
  c.fillRect(0, 0, 960, 540);
  glow(c, [451, 253], 585, tint, 0.16);
  glow(c, [847, 157], 371, ice, 0.052);
  c.globalAlpha = 0.18;
  c.fillStyle = "#a8cec6";
  for (let x = 24; x < 960; x += 24)
    for (let y = 18; y < 540; y += 24) c.fillRect(x, y, 1.6, 1.6);
  for (let x = 96; x <= 864; x += 192)
    for (let y = 90; y <= 450; y += 120) {
      c.fillRect(x - 5, y, 11, 1);
      c.fillRect(x, y - 5, 1, 11);
    }
}

function voice(c: Context, a: number, v: number) {
  // Offset slices in depth, with a travelling envelope like a waterfall plot.
  const ink = gradient(
    c,
    [54, 0],
    [906, 0],
    ["#22625f", ice, "#72ffd3", "#c2ffd5", "#faca8c", "#ae5547"],
  );
  const rate = 2.7 + 1.7 * v;
  const at = (u: number, z: number): Point => {
    const phase = u - z * 0.065;
    const carrier =
      sin(tau * rate * phase - 2 * a) + 0.35 * cos(13 * PI * phase + a + v * 5);
    const swell =
      104 * bell((phase - 0.4 - 0.13 * cos(a)) * 4.7) +
      62 * bell((phase - 0.69 - 0.09 * sin(2 * a)) * 6.2);
    return [
      70 + u * 764 + 56 * z,
      222 +
        z * 97 +
        119 * Math.tanh(((9 + swell) * carrier * sin(PI * u)) / 118),
    ];
  };
  glow(c, [465, 272], 302, mint, 0.095);
  for (let row = 0; row <= 40; row++) {
    const z = row / 40;
    const pts = curve(145, (u) => at(u, z));
    const edge = row % 8 === 0;
    stroke(
      c,
      [...pts, [pts[145][0], 459], [pts[0][0], 459]],
      "transparent",
      1,
      0.075,
      "#071519",
    );
    stroke(c, pts, ink, edge ? 2.4 : 1.25, edge ? 0.98 : 0.68);
    if (edge) {
      for (let i = 0; i < 16; i++)
        dot(c, at((i + 0.3) / 16, z), 2.35, bone, 0.85);
      const marker = wrap(0.28 + a / tau - 0.09 * z);
      const p = at(marker, z);
      glow(c, p, 23, mint, 0.45 * sin(PI * marker));
      dot(c, p, 4, bone, sin(PI * marker));
    }
  }
}

// A fixed example above a rolling input buffer. Only one of the three
// synthetic envelopes matches the reference inside the listening window.
function wake(c: Context, a: number, v: number) {
  const period = 141,
    step = 8,
    half = 18;
  const offset = period * wrap(a / tau + 0.57);
  const proximity = Math.abs(offset - period / 2);
  const match = bell(proximity / 5);
  const amplitude = (n: number, variant: number) => {
    const u = n / half;
    const shape =
      0.77 * bell((u + 0.42 - 0.2 * v) * 4) +
      0.51 * bell((u - 0.12) * 7) +
      0.91 * bell((u - 0.48 + 0.08 * v) * 6);
    const other = 0.6 * bell((u - 0.34) * 4) + 0.85 * bell((u + 0.14) * 5);
    const h = variant === 1 ? shape : variant === 0 ? other : shape * other;
    return (
      2.5 + 81 * h * (0.72 + 0.23 * sin(n * (1.6 + v) + v) + 0.17 * cos(n * 4))
    );
  };
  const bar = (
    x: number,
    y: number,
    h: number,
    color: string,
    strength: number,
  ) => {
    stroke(
      c,
      [
        [x, y - h],
        [x, y + h],
      ],
      color,
      4.8,
      strength,
    );
    dot(c, [x, y - h], 2.2, bone, 0.65 * strength);
  };
  const left = 480 - (half + 1) * step,
    right = 960 - left;
  glow(c, [480, 342], 243, mint, 0.08 + match * 0.27);
  for (const x of [left, right]) {
    stroke(
      c,
      [
        [x, 112],
        [x, 438],
      ],
      mint,
      1.8,
      0.46,
    );
    for (const y of [252, 438]) {
      const sx = x === left ? 1 : -1,
        sy = y === 252 ? 1 : -1;
      stroke(
        c,
        [
          [x + sx * 18, y],
          [x, y],
          [x, y + sy * 18],
        ],
        match > 0.5 ? mint : ember,
        3.5,
      );
    }
  }
  for (let i = -half; i <= half; i++)
    bar(480 + i * step, 161, 0.72 * amplitude(i, 1), ember, 1);
  stroke(
    c,
    [
      [55, 345],
      [905, 345],
    ],
    mint,
    1.5,
    0.28,
  );
  for (let i = -53; i <= 53; i++) {
    const cursor = i + offset;
    const n = Math.floor(cursor);
    const x = 480 + (n - offset) * step;
    const block = ((n % period) + period) % period;
    const index = (block % 47) - 23;
    const opacity = fade((425 - Math.abs(x - 480)) / 43);
    const inside = x > left && x < right;
    bar(
      x,
      345,
      amplitude(index, Math.floor(block / 47)),
      inside ? mint : ice,
      opacity * (inside ? 1 : 0.47),
    );
  }
  for (const x of [left, right]) {
    glow(c, [x, 238], 52, mint, match * 0.95);
    dot(c, [x, 238], 4 + 4 * match, mint, 0.53 + 0.47 * match);
  }
}

function spectrum(c: Context, a: number, v: number) {
  const colors = [
    "#1d6567",
    "#198f84",
    "#20b295",
    "#44ddaa",
    "#83f5bd",
    "#f3e197",
    ember,
  ];
  for (let row = 0; row < 10; row++) {
    const t = a * 2 - row * 0.21;
    for (let col = 0; col < 32; col++) {
      const u = col / 31;
      const x = 72 + col * 22 + row * 13,
        y = 296 + row * 14 - col * 0.67;
      const energy =
        1.9 +
        12 * bell(8 * (u - 0.25 - 0.135 * sin(t))) +
        9 * bell(12 * (u - 0.57 - 0.12 * cos(t * 1.5 + v * 5))) +
        6 * bell(13 * (u - 0.81 - 0.11 * sin(t + v))) +
        1.5 * sin(33 * u + t);
      // Each band has a lit cap and a shaded side.
      const h = Math.min(179, energy * 10.5),
        top = y - h;
      const colIndex = Math.min(6, Math.floor(energy * 0.43));
      c.globalAlpha = 0.98;
      c.fillStyle = "#083936";
      c.fillRect(x, top, 18, h);
      c.fillStyle = colors[colIndex];
      c.globalAlpha = 0.32 + (0.46 * row) / 10;
      c.fillRect(x, top, 15, h);
      c.globalAlpha = 1;
      c.fillStyle = colors[Math.min(6, colIndex + 1)];
      c.fillRect(x, top, 18, 5);
      c.fillStyle = "#06333088";
      for (let k = y - 6; k > top + 5; k -= 9) c.fillRect(x, k, 18, 2);
      if (colIndex > 4) glow(c, [x + 9, top], 26, ember, 0.25);
    }
  }
}

function stream(c: Context, a: number, v: number) {
  // Two counter-propagating streams. Sample identical paths for trails and tips.
  for (const side of [-1, 1]) {
    const color = side === -1 ? mint : ember;
    for (let lane = 0; lane < 24; lane++) {
      const angle = (tau * lane) / 24;
      const track = (u: number): Point => {
        const turn = angle + 7 * u + side * a;
        const spread = 21 + (24 + 9 * v) * (1 + cos(4 * PI * u + a));
        const center = cos(2 * PI * u + 0.42 * sin(a));
        return [
          70 + 820 * u,
          270 + side * (91 * center + 0.85 * spread * sin(turn)),
        ];
      };
      stroke(c, curve(72, track), color, 1.2, 0.15);
      for (let k = 0; k < 6; k++) {
        const u = wrap((-side * a) / tau + k / 6 + lane * 0.127);
        const p = track(u),
          opacity = fade(10 * Math.min(u, 1 - u));
        const size = 2.15 + 1.55 * cos(angle + 7 * u + side * a);
        stroke(
          c,
          curve(8, (f) => track(u + side * (1 - f) * 0.022)),
          color,
          size,
          0.55 * opacity,
        );
        if (k % 3 === 0 && size > 2.5) glow(c, p, 20, color, 0.3 * opacity);
        dot(c, p, size, bone, opacity);
      }
    }
  }
}

function scope(c: Context, a: number, v: number) {
  const at = (u: number): Point => [
    66 + 828 * u,
    271 +
      88 * sin((2 + v) * tau * u - 2 * a) +
      38 * sin(5 * tau * u - a) +
      12 * cos(13 * tau * u + 2 * a),
  ];
  for (let i = 0; i <= 12; i++)
    stroke(
      c,
      [
        [66 + i * 69, 110],
        [66 + i * 69, 430],
      ],
      mint,
      1,
      0.16,
    );
  for (let i = 0; i <= 8; i++)
    stroke(
      c,
      [
        [66, 110 + i * 40],
        [894, 110 + i * 40],
      ],
      mint,
      i === 4 ? 2 : 1,
      0.16,
    );
  const points = curve(260, at);
  stroke(
    c,
    [...points, [894, 430], [66, 430]],
    "transparent",
    1,
    1,
    gradient(c, [0, 121], [0, 430], ["#39e8b347", "#39e8b300"]),
  );
  stroke(c, points, mint, 12, 0.09);
  stroke(c, points, mint, 3.3);
  const count = 20 + Math.round(v * 10);
  for (let i = 0; i <= count; i++) {
    const u = i / count,
      p = at(u);
    stroke(c, [[p[0], 430], p], ember, 1.4, 0.52);
    dot(c, p, 5.4, ember);
    glow(c, p, 18, ember, 0.27);
  }
}

// Stack projected profiles from the back to the front of the build plane.
function contours(c: Context, a: number, v: number, layers: boolean) {
  const phase = wrap(0.62 + a / tau);
  const count = 42,
    sides = 3 + Math.floor(v * 5);
  const progress = Math.min(1, phase / 0.86);
  const alpha = layers ? fade((1 - phase) / 0.1) : 1;
  const project = (u: number, h: number): Point => {
    const angle = u * tau;
    const twist = layers ? 1.2 * h : (1.7 + 1.68 * sin(a)) * h + 0.25 * cos(a);
    const radius =
      (172 + 35 * cos(5.75 * h + v * 2)) *
      (1 + 0.2 * cos(sides * (angle - twist)));
    return [
      480 + radius * cos(angle),
      366 - 196 * h + 0.303 * radius * sin(angle),
    ];
  };
  const metal = gradient(
    c,
    [244, 0],
    [716, 0],
    ["#0f6173", "#69e6ef", mint, "#c5ffd7", "#39c69a", "#0d6772"],
  );
  const skin = gradient(
    c,
    [250, 0],
    [710, 0],
    ["#10373b", "#17504f", "#0b2a2d", "#175247", "#134746"],
  );
  const completed = layers ? progress * count : count;
  for (let i = 0; i < 5; i++)
    ring(c, [480, 366], 233 + 25 * i, 0.282, mint, 1.5, 0.2 - i * 0.032);
  for (let i = 0; i <= count; i++) {
    const h = i / count;
    const path = curve(108, (u) => project(u, h));
    if (layers) stroke(c, path, ice, 1.2, 0.14);
    if (i > completed) continue;
    stroke(c, path, metal, i === count ? 3 : 1.95, alpha, skin);
  }
  if (layers) {
    const h = Math.ceil(completed) / count;
    const tip = wrap(completed);
    if (completed < count) {
      const path = curve(108, (u) => project(tip * u, h));
      stroke(c, path, ember, 11, 0.13 * alpha);
      stroke(c, path, ember, 4, alpha);
      const p = project(tip, h);
      stroke(c, [[p[0], 83], p], ember, 2, 0.64 * alpha);
      spark(c, p, ember, 7);
    }
  } else {
    for (let i = 0; i < sides * 3; i++) {
      const u = i / (sides * 3);
      const p = project(u, 1);
      if (sin(u * tau) > 0.05)
        stroke(
          c,
          curve(42, (h) => project(u, h)),
          mint,
          1.4,
          0.65,
        );
      dot(c, p, 3.7, i % sides === 0 ? ember : bone);
    }
    const p = project(0.08, 1);
    stroke(c, [[480, 170], p], ember, 3);
    spark(c, p, ember);
  }
}

function pixels(c: Context, a: number, v: number) {
  const palette = [
    "#16434b",
    "#185958",
    "#237c8d",
    "#25adac",
    "#43cfaa",
    "#74efaf",
    "#b0fbbd",
    "#ffca8c",
    "#ff9864",
  ];
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 33; col++) {
      const x = 71 + col * 23 + row * 5.65;
      const y = 135 + row * 21 - col * 0.65;
      const d = Math.hypot(col - 15 - 7 * cos(a), row - 7 - 4 * sin(a));
      const l = fade(
        0.5 +
          0.31 * cos(0.63 * d - 3 * a) +
          0.23 * sin(0.52 * col + v * row * 0.7 + a) +
          0.14 * sin(0.57 * row - a),
      );
      const hue = palette[Math.round(l * 8)];
      if (l > 0.56) glow(c, [x, y], 23, hue, (0.56 * (l - 0.56)) / 0.44);
      dot(c, [x, y + 2], 9.35, "#061618");
      dot(c, [x, y], 8.5, hue);
      dot(c, [x - 1, y - 2], 5.4, bone, 0.1 + 0.52 * pow(l, 3));
      dot(c, [x - 3, y - 4], 1.9, bone, 0.29 + 0.52 * l);
    }
  }
}

// Interpolate by length so the pulse travels at constant speed around corners.
function along(points: Point[], u: number): Point {
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let left = u * lengths.reduce((n, value) => n + value, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const [x, y] = points[i];
      const f = left / lengths[i];
      return [x + (points[i + 1][0] - x) * f, y + (points[i + 1][1] - y) * f];
    }
    left -= lengths[i];
  }
  return points.at(-1)!;
}

function traces(c: Context, a: number, v: number) {
  for (let row = 0; row < 11; row++) {
    const y = 148 + row * 28;
    const x = 91 + ((row * 3) % 5) * 32;
    const offset = 39 + 11 * cos(v * tau);
    const mid = 314 + row * 8;
    const end = 872 - ((row * 2) % 5) * 36;
    const path: Point[] = [
      [x, y],
      [mid - offset, y],
      [mid, y - offset],
      [mid + 85, y - offset],
      [mid + 85 + offset, y],
      [end, y],
    ];
    const color = (row + Math.floor(4 * v)) % 4 === 0 ? ember : mint;
    stroke(c, path, "#092025", 17);
    stroke(c, path, color, 10, 0.36);
    stroke(c, path, color, 2.3, 0.85);
    for (const p of [path[0], path.at(-1)!]) {
      dot(c, p, 13, "#051614");
      ring(c, p, 10.2, 1, color, 5);
      ring(c, p, 6.4, 1, bone, 1.25, 0.76);
    }
    const u = wrap(a / tau + ((row * 7) % 11) / 11);
    const pulse = along(path, u);
    const strength = fade(16 * Math.min(u, 1 - u));
    const trail = curve(16, (f) => along(path, Math.max(u - 0.16 * f, 0)));
    stroke(
      c,
      trail,
      gradient(c, trail[0], trail[16], [color, color + "00"]),
      7,
      strength,
    );
    glow(c, pulse, 43, color, 0.58 * strength);
    dot(c, pulse, 6, bone, strength);
    for (const p of [
      [x - 37, y],
      [end + 37, y],
    ] as Point[])
      ring(c, p, 4, 1, mint, 2, 0.32);
  }
}

function radio(c: Context, a: number, v: number) {
  const origin: Point = [436 + v * 78, 266];
  const t = wrap((3 * a) / tau);
  const project = (r: number, angle: number): Point => [
    origin[0] + r * cos(angle),
    origin[1] + r * 0.418 * sin(angle),
  ];
  for (let i = 0; i < 6; i++) {
    const r = (i + t) * 71;
    const power = fade((426 - r) / 140);
    ring(c, origin, r, 0.418, mint, 12, 0.075 * power);
    ring(c, origin, r, 0.418, mint, 2.35, 0.86 * power);
  }
  for (let i = 0; i < 7; i++) {
    const r = 118 + ((i * 5) % 7) * 39,
      point = project(r, (i * tau) / 7 + v);
    const received = pow(0.5 + 0.5 * cos(tau * (t - r / 71)), 16);
    stroke(c, [origin, point], ice, 1.5, 0.32);
    ring(c, point, 18 + received * 13, 0.52, ember, 2, 0.45 + received * 0.54);
    const p: Point = [point[0], point[1] - 22];
    stroke(c, [point, p], ember, 2, 0.87);
    glow(c, p, 29 + received * 37, ember, 0.38 + received * 0.55);
    dot(c, p, 6 + received * 4, ember);
    dot(c, p, 2.5, bone);
  }
  spark(c, origin, mint, 11);
}

// Two six-hop routes across the same network. A pulse spends an equal
// interval on each hop so that it visits each relay in sequence.
function mesh(c: Context, a: number, v: number) {
  const t = 2 * wrap(a / tau + 0.28);
  const paths = [
    [1, 0, 0, 1, 1, 2, 1],
    [1, 2, 2, 1, 0, 0, 1],
  ];
  const rows = paths[Math.floor(t)];
  const hop = wrap(t) * 6;
  const opacity = fade(3 * Math.min(hop, 6 - hop));
  const node = (col: number, row: number): Point => [
    97 + 127 * col + 21 * (row - 1) + 10 * sin(col * 3 + row + v * tau),
    158 + 119 * row - 16 * (col % 2) + 19 * cos(col * 1.4 + v * tau + row),
  ];
  const route = rows.map((row, col) => node(col, row));
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row < 3; row++) {
      const p = node(col, row);
      if (row < 2) stroke(c, [p, node(col, row + 1)], mint, 1.3, 0.32);
      if (col < 6) {
        stroke(c, [p, node(col + 1, row)], ice, 1.6, 0.36);
        for (const path of paths)
          if (path[col] === row && path[col + 1] !== row)
            stroke(c, [p, node(col + 1, path[col + 1])], ice, 1.3, 0.28);
      }
    }
  }
  stroke(c, route, ember, 10, 0.09 * opacity);
  stroke(c, route, ember, 2.8, 0.88 * opacity);
  const index = Math.floor(hop);
  const tip = along(route.slice(index, index + 2), wrap(hop));
  stroke(c, [...route.slice(0, index + 1), tip], mint, 5, opacity);
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row < 3; row++) {
      const p = node(col, row),
        on = rows[col] === row;
      const color = on && col > hop ? ember : mint;
      const power = on ? opacity : 0;
      const age = hop - col;
      if (age >= 0 && age < 1 && on)
        ring(c, p, 15 + 54 * age, 0.74, ice, 3, (1 - age) * opacity);
      if (power) glow(c, p, 49, color, 0.46 * power);
      ring(c, p, 20, 0.74, mint, 1.75, 0.39);
      if (power) ring(c, p, 20, 0.74, color, 1.75, 0.86 * power);
      dot(c, p, 11, "#062023");
      dot(c, p, 8.5, mint, 0.55);
      dot(c, p, 8.5, color, power);
      dot(c, p, 3.8, bone, 0.68 + 0.32 * power);
    }
  }
  glow(c, tip, 58, ember, 0.98 * opacity);
  dot(c, tip, 11, ember, opacity);
  dot(c, tip, 5.5, bone, opacity);
}

function orbit(c: Context, a: number) {
  const origin: Point = [480, 363];
  const dome = (bearing: number, altitude: number): Point => [
    480 + cos(altitude) * 354 * cos(bearing),
    363 + cos(altitude) * 88 * sin(bearing) - 257 * sin(altitude),
  ];
  for (let i = 0; i < 6; i++) {
    stroke(
      c,
      curve(96, (t) => dome(t * tau, (i * PI) / 12)),
      mint,
      i ? 1.2 : 2,
      i ? 0.32 : 0.95,
    );
  }
  for (let i = 0; i < 24; i++)
    stroke(
      c,
      curve(40, (t) => dome((i * tau) / 24, (t * PI) / 2)),
      mint,
      1.2,
      0.24,
    );
  for (let i = 0; i < 3; i++) {
    const pass = (t: number): Point =>
      dome(i * 1.08 + PI * t, (0.61 + 0.33 * i) * sin(t * PI));
    const u = wrap(0.47 + a / tau + i / 3);
    const color = i === 0 ? ember : ice;
    stroke(c, curve(96, pass), color, 2.5, 0.65);
    const p = pass(u);
    const opacity = fade(9 * Math.min(u, 1 - u));
    stroke(
      c,
      curve(22, (t) => pass(Math.max(0, u - t * 0.18))),
      color,
      5,
      opacity,
    );
    stroke(c, [p, origin], color, 1.7, 0.59 * opacity);
    glow(c, p, 54, color, 0.52 * opacity);
    dot(c, p, i === 0 ? 9 : 6, color, opacity);
    dot(c, p, 3, bone, opacity);
  }
  spark(c, origin, mint, 7);
}

function joints(c: Context, a: number, v: number) {
  // Solve the elbow of a planar two-link mechanism with constant link lengths.
  const base: Point = [268, 394];
  const route = (t: number): Point => [
    592 + 201 * cos(t),
    291 + (76 + 26 * v) * sin(t * 2),
  ];
  const tip = route(a + 0.65);
  const dx = tip[0] - base[0],
    dy = tip[1] - base[1];
  const length = Math.hypot(dx, dy);
  const reach = Math.sqrt(280 ** 2 - length ** 2 / 4);
  const elbow: Point = [
    base[0] + dx / 2 + (reach * dy) / length,
    base[1] + dy / 2 - (reach * dx) / length,
  ];
  stroke(
    c,
    curve(160, (u) => route(u * tau)),
    ember,
    2.5,
    0.67,
  );
  stroke(
    c,
    curve(36, (u) => route(a + 0.65 - u * 0.84)),
    ember,
    5,
  );
  for (let i = 0; i < 36; i++) dot(c, route((i * tau) / 36), 3.5, ember);
  for (let i = 0; i < 3; i++)
    ring(c, base, 41 + i * 14, 1, mint, 1.4, 0.42 - i * 0.1);
  stroke(
    c,
    [[base[0], elbow[1]], elbow, [elbow[0], base[1]], base],
    ice,
    1.3,
    0.38,
  );
  for (const pair of [
    [base, elbow],
    [elbow, tip],
  ]) {
    stroke(c, pair, "#061718", 26);
    stroke(c, pair, gradient(c, pair[0], pair[1], [ice, "#208577", mint]), 18);
    stroke(c, pair, "#122f2d", 4);
  }
  for (const p of [base, elbow, tip]) {
    dot(c, p, 23, "#0e2927");
    ring(c, p, 23, 1, mint, 3.5);
    ring(c, p, 15, 1, bone, 1, 0.66);
    spark(c, p, p === tip ? ember : mint, 8);
  }
}

function bits(c: Context, a: number, scene: Illustration) {
  const bytes = new TextEncoder().encode(scene.name);
  const count = Math.min(bytes.length, 20);
  const step = Math.min(76, 809 / count);
  const offset = Math.floor(wrap(a / tau) * bytes.length);
  const scan = ((a / tau) * bytes.length) % 1;
  const overflow = bytes.length > count;
  // Long names scroll the byte window. Short names keep every column in view.
  for (let i = 0; i < count + Number(overflow); i++) {
    const byte = bytes[(i + (overflow ? offset : 0)) % bytes.length];
    const x = 480 + (i - (count - 1) / 2 - (overflow ? scan : 0)) * step;
    const distance = Math.abs(i - offset - scan);
    const light = overflow
      ? bell((x - 480) / 71)
      : bell(Math.min(distance, count - distance) / 1.08);
    const opacity = fade(Math.min(927 - x, x - 33) / 49);
    for (let y = 0; y < 8; y++) {
      const on = (byte & (128 >> y)) !== 0;
      const p: Point = [x, 140 + y * 38];
      const color = light > 0.55 ? ember : mint;
      const r = on ? 12 + 2 * light : 5;
      if (on) glow(c, p, 29, color, opacity * (0.38 + 0.37 * light));
      dot(c, p, r, on ? color : "#49726b", opacity);
      if (on) dot(c, [x - 3, p[1] - 3], 5, bone, opacity * 0.54);
    }
  }
}

// The frame depends only on the scene and position. Seeking, looping and
// exporting use the same clock. Text can be omitted for a shared still.
export function drawFrame(
  c: Context,
  scene: Illustration,
  seconds: number,
  fonts?: { sans: string; mono: string },
) {
  c.save();
  c.scale(c.canvas.width / 960, c.canvas.height / 540);
  c.lineCap = "round";
  c.lineJoin = "round";
  const a = wrap(seconds / duration) * tau,
    v = scene.seed / 4294967296;
  background(c, v < 0.5 ? "#0cd9bb" : "#47b2cc");
  switch (scene.subject) {
    case "voice":
      voice(c, a, v);
      break;
    case "wake":
      wake(c, a, v);
      break;
    case "mesh":
      mesh(c, a, v);
      break;
    case "stream":
      stream(c, a, v);
      break;
    case "spectrum":
      spectrum(c, a, v);
      break;
    case "scope":
      scope(c, a, v);
      break;
    case "profile":
    case "layers":
      contours(c, a, v, scene.subject === "layers");
      break;
    case "pixels":
      pixels(c, a, v);
      break;
    case "traces":
      traces(c, a, v);
      break;
    case "radio":
      radio(c, a, v);
      break;
    case "orbit":
      orbit(c, a);
      break;
    case "joints":
      joints(c, a, v);
      break;
    case "bits":
      bits(c, a, scene);
      break;
  }
  if (fonts) {
    c.globalAlpha = 1;
    c.textBaseline = "middle";
    const size = scene.name.length > 32 ? 26 : scene.name.length > 22 ? 31 : 36;
    c.font = "600 " + size + "px " + fonts.sans;
    c.fillStyle = bone;
    c.fillText(scene.name, 44, 54, 866);
    c.font = "500 22px " + fonts.mono;
    c.fillStyle = "#c2ded3";
    c.fillText(scene.label.toUpperCase(), 46, 491, 759);
  }
  c.restore();
}
