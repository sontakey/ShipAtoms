import { type Shot, type XYZ, between, ease, mix } from "./motionCamera";
import {
  glow,
  stroke,
  spark,
  curve,
  ice,
  bone,
  wrap,
  tau,
  bell,
} from "./motionPaint";
const { sin, cos, PI } = Math;

// Coarse silhouettes on the unit sphere. The routes are deliberately
// illustrative and never reveal or imply a server's real location.
const land = [
  [
    [-168, 67],
    [-134, 71],
    [-106, 74],
    [-57, 55],
    [-64, 46],
    [-81, 30],
    [-86, 23],
    [-96, 23],
    [-85, 12],
    [-101, 16],
    [-119, 33],
    [-127, 53],
    [-164, 61],
  ],
  [
    [-81, 6],
    [-73, 12],
    [-54, 6],
    [-34, -6],
    [-48, -24],
    [-65, -51],
    [-73, -54],
    [-72, -19],
    [-81, -5],
  ],
  [
    [-53, 59],
    [-63, 78],
    [-25, 83],
    [-19, 73],
  ],
  [
    [-16, 17],
    [-6, 35],
    [13, 37],
    [33, 31],
    [43, 12],
    [51, 11],
    [42, -1],
    [38, -18],
    [27, -34],
    [18, -35],
    [10, -4],
    [3, 5],
    [-13, 5],
  ],
  [
    [-9, 37],
    [-3, 46],
    [12, 55],
    [18, 70],
    [24, 70],
    [29, 59],
    [54, 71],
    [86, 72],
    [109, 78],
    [179, 66],
    [167, 55],
    [134, 53],
    [126, 42],
    [118, 23],
    [108, 13],
    [104, 1],
    [92, 22],
    [81, 10],
    [73, 8],
    [69, 23],
    [56, 23],
    [49, 15],
    [38, 30],
    [26, 40],
    [20, 38],
    [12, 45],
  ],
  [
    [112, -22],
    [131, -12],
    [138, -17],
    [145, -10],
    [154, -29],
    [143, -39],
    [131, -34],
    [113, -35],
  ],
  [
    [45, -24],
    [50, -13],
    [48, -22],
  ],
  [
    [100, 4],
    [115, -3],
    [127, -2],
    [136, -8],
    [112, -9],
  ],
  [
    [132, 32],
    [145, 45],
    [140, 35],
  ],
  [
    [-9, 50],
    [-7, 58],
    [2, 51],
  ],
];
function onLand(x: number, y: number) {
  return land.some((poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i],
        [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
        inside = !inside;
    }
    return inside;
  });
}
const samples: { longitude: number; latitude: number; land: boolean }[] = [];
function sphere() {
  if (!samples.length)
    for (let i = 0; i < 7600; i++) {
      const longitude = wrap(i * 0.61803398875) * tau - PI;
      const latitude = Math.asin((2 * (i + 0.5)) / 7600 - 1);
      samples.push({
        longitude,
        latitude,
        land: onLand((longitude * 180) / PI, (latitude * 180) / PI),
      });
    }
  return samples;
}

function relay(q: Shot) {
  const { t, a, c, scene, key, edge } = q;
  const cloud = q.has("cloud"),
    choice = q.has("choice", "hybrid");
  const box = cloud
    ? 0
    : choice
      ? 0.5 - 0.5 * cos(a)
      : 0.76 + 0.24 * cos(a * 2);
  const angle = a + q.v * tau;
  const spin = 0.22 + 0.13 * sin(a);
  const x0 = 1.484 + 0.043 * cos(2 * a);
  const earth = (lon: number, lat: number, size = 1): XYZ => {
    const x = sin(lon + angle) * cos(lat),
      y = sin(lat),
      z = cos(lon + angle) * cos(lat);
    // Equal-area points contract into a softly chamfered processor block.
    const cube =
      (0.77 + 0.032 * cos(12 * lat - a * 3)) /
      (x ** 8 + y ** 8 + z ** 8) ** 0.125;
    const r = size * mix(1.08, cube, box);
    return [
      r * (cos(spin) * x - sin(spin) * y),
      x0 + r * (cos(spin) * y + sin(spin) * x),
      0.221 + r * z,
    ];
  };
  const center = q.project(0, x0, 0.221);
  glow(c, center, 182, "#011019", 0.96);
  glow(c, center, 134, key, 0.22);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 12; i++) {
    const lon = (PI * i) / 6;
    stroke(
      c,
      curve(48, (v) => q.p(earth(lon, (v - 0.5) * PI))),
      ice,
      1,
      0.28,
    );
  }
  for (let i = -4; i <= 4; i++) {
    const lat = (i * PI) / 10;
    stroke(
      c,
      curve(88, (v) => q.p(earth(v * tau, lat))),
      key,
      1,
      0.27,
    );
  }
  const groups = Array.from({ length: 6 }, () => new Path2D());
  let j = 0;
  for (const { longitude, latitude, land } of sphere()) {
    const p = earth(longitude, latitude);
    const [x, y] = q.p(p);
    const front = ease(
      0.26 +
        0.92 *
          ((p[2] - 0.221) * cos(q.spin) +
            p[0] * sin(q.spin) +
            0.35 * (p[1] - x0)),
    );
    const core = (j++ + scene.seed) % 5;
    const lit = mix(land ? 1 : 0.13, core === 0 ? 0.18 : 0.88, box);
    const k = Math.min(
      5,
      Math.floor(
        lit * (0.72 + front * 3.95 + 1.6 * bell((p[1] - x0 - sin(a * 3)) * 11)),
      ),
    );
    const r = 0.85 + 0.26 * k;
    groups[k].rect(x - r * 0.5, y - r * 0.5, r, r);
  }
  for (let i = 0; i < groups.length; i++) {
    c.fillStyle = i > 3 ? key : ice;
    c.globalAlpha = [0.108, 0.21, 0.31, 0.44, 0.78, 0.87][i];
    c.fill(groups[i]);
  }
  c.restore();
  // Link different patches of the visible shell. Rotate them with the earth.
  for (let i = 0; i < 4; i++) {
    const from = q.rand(i) * tau,
      lat = 0.28 + q.rand(i + 22) * 0.54;
    const length = 1.4 + q.rand(i + 18) * 0.99;
    const at = (u: number) =>
      earth(from + u * length, lat - 1.14 * u, 1 + 0.42 * sin(PI * u));
    const front = ease(0.58 + 0.56 * cos(from + angle + 0.5 * length));
    q.stream(
      at,
      i % 2 ? edge : bone,
      0.19 + 0.79 * front,
      t * 3 + i * 0.3,
      1,
      1.16,
    );
  }
  q.ripple([0, 0.136, 0.221], 1.16, 0.88, key, 5);
}

export function network(q: Shot) {
  const { c, t, a, scene, key, edge } = q;
  const voice = q.has("voice", "wake", "press", "text");
  const server = q.active(
    "server",
    "cloud",
    "stream",
    "choice",
    "hybrid",
    "local",
  );
  const direction = scene.variant % 2 ? -1 : 1;
  const port = (sign: number): XYZ => [sign * 2.78, 1.19, 0.645];
  for (const sign of [-1, 1]) {
    const from = port(sign),
      color = sign === -1 ? ice : key;
    q.ripple(from, 0.73, 0.76, color, 5);
    for (let i = 0; i < 16; i++) {
      const x = sign * (1.579 + Math.floor(i / 8) * 1.19);
      const y = 0.185 + 0.271 * (i % 8);
      const glowAt = q.project(x + 0.318, y, -0.782);
      const power = bell((wrap(t * 4 + (i % 8) / 8 + sign * 0.12) - 0.5) * 6);
      glow(c, glowAt, 18, color, 0.6 * power);
      const k = q.envelope(t + 0.014 * i);
      stroke(
        c,
        [
          q.project(x - 0.41, y, -0.769),
          q.project(x - 0.41 + 0.548 * k, y, -0.769),
        ],
        color,
        2.4,
        0.24 + 0.71 * power,
      );
    }
    for (let j = 0; j < 6; j++) {
      const angle = (tau * j) / 6;
      const end: XYZ = [0.68 * sign, 1.37, 0.397];
      const route = (u: number): XYZ => {
        const p = between(from, end, u),
          h = sin(PI * u);
        const twist = u * 6 + a * direction + angle;
        const wave = voice ? 0.42 * q.envelope(t - u * 0.123) : 0.116;
        return [
          p[0],
          p[1] + h * (0.64 + 0.18 * cos(a + j) + wave * cos(twist)),
          p[2] + h * (0.26 * sin(twist) + 0.2),
        ];
      };
      const send = (u: number) => route(sign < 0 ? u : 1 - u);
      q.stream(
        send,
        sign < 0 ? key : edge,
        (j % 3 === 0 ? 0.87 : 0.34) * (0.82 + 0.18 * server),
        t * 2 + j * 0.19,
        2,
        1.54,
      );
    }
    if (voice) {
      for (let k = 0; k < 14; k++) {
        const x = from[0] + (k - 6.5) * 0.055;
        const h =
          (0.19 + 0.43 * q.envelope(t - 0.007 * k - 0.19 * sign)) *
          (0.69 + 0.46 * q.rand(10 + k));
        stroke(
          c,
          [q.project(x, 1.21, 0.729), q.project(x, 1.21 + h, 0.729)],
          sign < 0 ? key : edge,
          2.9,
          0.84,
        );
      }
    }
  }
  const reply = (u: number): XYZ => [
    2.78 - 5.56 * u,
    1.19 - 0.92 * sin(PI * u) ** 0.76,
    0.645 + 1.11 * sin(PI * u),
  ];
  q.stream(reply, edge, 0.95, t * 2, 4);
  q.stream(
    (u) => {
      const p = reply(1 - u);
      p[1] += 0.104 * sin(u * PI);
      return p;
    },
    key,
    0.57,
    t * 2 + 0.2,
    3,
  );
  relay(q);
  for (const sign of [-1, 1])
    spark(
      c,
      q.p(port(sign)),
      sign < 0 ? key : edge,
      4 + 4 * q.envelope(t + 0.117 * sign),
    );
  q.pin(port(-1), voice ? (q.has("press") ? "Button" : "Speech") : "Request");
  q.pin(
    port(1),
    q.has("cloud")
      ? "Cloud"
      : q.has("server")
        ? "Local server"
        : voice
          ? "Processing"
          : "Response",
    true,
    edge,
  );
  return (v: number) =>
    voice
      ? q.envelope(v) * 1.3 * sin(tau * 35 * v)
      : Math.sign(sin(tau * v * 19 + q.v * 11)) *
        (0.23 + 0.72 * bell((wrap(v * 4) - 0.5) * 4));
}
