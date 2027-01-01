import { type Shot, type XYZ, ease } from "./motionCamera";
import { shell } from "./motionSolid";
import { bone, ice, tau, curve, stroke, spark, glow } from "./motionPaint";
const { cos, sin, PI, abs, sign } = Math;
const floor = 0.266;
const round = (x: number, r: number) => sign(x) * abs(x) ** r;

function bins(q: Shot) {
  const { c, a, key, edge, scene } = q;
  const honey = q.has("honeycomb");
  const n = honey ? 5 : 3 + (scene.seed % 3);
  const rows = honey ? 3 : 2 + Math.floor(q.rand(5) * 2);
  const size = 3.71 / n;
  const depth = honey ? size * 0.866 : 2.464 / rows;
  const items = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < n; i++) {
      const x =
        (i - (n - 1) / 2) * size + (honey ? ((j % 2) - 0.5) * size * 0.5 : 0);
      const z = (j - (rows - 1) / 2) * depth + 0.13;
      const phase = a + i * 0.71 + j * 1.078 + q.v * tau;
      const v = 0.5 - 0.5 * cos(phase);
      const h = 0.279 + v * (0.68 + q.rand(i + j * n) * 0.63);
      const width = (honey ? 0.472 : 0.463) * size;
      const profile = (u: number, t: number): XYZ => {
        const b = (u + 0.25) * tau;
        const r = 0.915 + 0.085 * t;
        return [
          x + r * width * (honey ? 1.177 * cos(b) : round(cos(b), 0.192)),
          floor + t * h,
          z +
            depth * 0.46 * r * (honey ? 1.396 * sin(b) : round(sin(b), 0.192)),
        ];
      };
      items.push({
        x,
        z,
        i,
        j,
        y: h,
        profile,
        dist: x * sin(q.spin) + z * cos(q.spin),
      });
    }
  }
  for (const { x, z, i, j, profile, y } of items.sort(
    (a, b) => a.dist - b.dist,
  )) {
    const color = (i + j) % 4 === 0 ? edge : key;
    const n = honey ? 6 : 24;
    shell(q, profile, 6, n, ((scene.seed % 3) + ((i + j) % 2) * 2) % 6, 0.89);
    const rim = curve(n, (u) => q.p(profile(u, 1)));
    stroke(c, rim, color, 4.21, 0.32);
    stroke(c, rim, bone, 1.4, 0.88);
    glow(c, q.project(x, floor + y, z), 29, color, 0.29);
  }
  q.pin([-1.82, floor, 1.33], honey ? "Honeycomb" : "Spacing");
  q.pin([1.812, floor, 0.127], "Profile", true);
}

function enclosure(q: Shot) {
  const { a, key, edge, c } = q;
  const w = 2.69 + 0.26 * sin(a),
    d = 1.78 + 0.19 * cos(2 * a + q.v * 3);
  const height = 0.784 + 0.28 * q.rand(63);
  const open = ease(0.65 - 0.81 * cos(a + 0.79));
  const lid = floor + height + 0.124 + 1.084 * open;
  const path = (y: number) =>
    curve(72, (u) =>
      q.project(
        w * 0.5 * round(cos(u * tau), 0.166),
        y,
        0.121 + d * 0.5 * round(sin(u * tau), 0.166),
      ),
    );
  const body = (u: number, v: number): XYZ => [
    w * 0.5 * round(cos(u * tau), 0.166),
    floor + height * v,
    0.121 + d * 0.5 * round(sin(u * tau), 0.166),
  ];
  stroke(c, path(floor), ice, 1.74, 0.96, "#144244");
  shell(q, body, 10, 60, q.scene.seed % 3, 0.87);
  stroke(c, path(floor + height), bone, 2.01, 0.93);
  const corners: XYZ[] = [];
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const x = side * (w * 0.5 - 0.226),
        z = 0.121 + sign * (d * 0.5 - 0.226);
      q.arc([x, floor + height, z], 0.094, edge, 0.92, 2.8);
      q.path(
        [
          [x, floor + height, z],
          [x, lid, z],
        ],
        ice,
        1.24,
        0.84 * open,
      );
      corners.push([x, lid + 0.112, z]);
    }
  shell(
    q,
    (u, v) => {
      const p = body(u, 0);
      p[1] = lid + 0.133 * v;
      return p;
    },
    2,
    64,
    2,
    0.95,
  );
  stroke(c, path(lid + 0.133), key, 2.12, 0.96, "#275365");
  for (const p of corners) {
    q.arc(p, 0.071, bone, 0.79, 2.14);
    const screw: XYZ = [p[0], p[1] + 0.239 * open, p[2]];
    q.path([p, screw], edge, 3, 0.94);
    q.arc(screw, 0.06, edge, 0.98, 3.31);
  }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.151;
    q.path(
      [
        [x, lid + 0.137, -0.278],
        [x, lid + 0.137, 0.481],
      ],
      "#071f30",
      4.3,
      0.9,
    );
    q.path(
      [
        [x + 0.022, lid + 0.137, -0.278],
        [x + 0.022, lid + 0.137, 0.481],
      ],
      ice,
      1,
      0.81,
    );
  }
  q.pin([-w * 0.48, floor + height, 0.47], "Profile");
  q.pin([w * 0.47, lid, 0.484], "Lid", true);
}

export function design(q: Shot) {
  const { c, t, a, key, edge, scene } = q;
  const angle = 0.76 * sin(a + 0.52) + 0.6;
  const loft = (u: number, v: number): XYZ => {
    const b = tau * u;
    const width =
      (1.019 + 0.148 * cos(v * tau)) * (1 + 0.076 * sin(5 * b + q.v * tau));
    const x = width * round(cos(b), 0.412),
      z = width * 0.71 * round(sin(b), 0.412);
    return [
      x * cos(v * angle) - z * sin(v * angle),
      floor + 2.118 * v,
      0.082 + z * cos(v * angle) + x * sin(v * angle),
    ];
  };
  if (q.has("stream")) {
    q.stream(
      (u) => [
        -3.143 + 1.52 * u,
        1.77 - 1.489 * u + 0.26 * sin(u * PI),
        -1.92 + 2.866 * u,
      ],
      ice,
      0.69,
      t * 3,
      3,
    );
  }
  if (q.has("honeycomb", "grid")) bins(q);
  else if (scene.cues.some((c) => c.label === "Enclosure profile"))
    enclosure(q);
  else {
    const v = 0.5 + 0.5 * sin(a - 0.6);
    shell(q, loft, 24, 56, scene.seed % 5, 0.56 + 0.32 * q.active("profile"));
    for (let i = 0; i <= 12; i++) {
      const r = curve(72, (u) => q.p(loft(u, i / 12)));
      stroke(
        c,
        r,
        i === 0 || i === 12 ? bone : key,
        i % 3 === 0 ? 1.91 : 1,
        0.71,
      );
    }
    for (let i = 0; i < 8; i++)
      stroke(
        c,
        curve(36, (u) => q.p(loft(i / 8, u))),
        ice,
        1.4,
        0.67,
      );
    const section = curve(64, (u) => q.p(loft(u, v)));
    stroke(c, section, edge, 7, 0.28);
    stroke(c, section, edge, 2.45, 0.99);
    spark(c, q.p(loft(t * 2, v)), edge, 4.4);
    q.pin(loft(0.476, 0.602), "Surface");
    q.pin(loft(0.046, v), "Section", true, edge);
  }
  // Dimension lines follow the footprint and carry no invented measurements.
  const width = q.has("grid", "honeycomb") ? 1.836 : 1.46 + 0.12 * sin(a);
  q.path(
    [
      [-width, floor, 1.592],
      [width, floor, 1.592],
    ],
    key,
    1.21,
    0.74,
  );
  for (const s of [-1, 1]) {
    const x = width * s;
    q.path(
      [
        [x, floor, 1.068],
        [x, floor, 1.73],
      ],
      ice,
      1.3,
      0.89,
    );
    q.path(
      [
        [x - 0.154 * s, floor, 1.52],
        [x, floor, 1.592],
        [x - 0.154 * s, floor, 1.663],
      ],
      bone,
      1.7,
      0.97,
    );
  }
  return (u: number) =>
    0.68 * sin(3 * tau * u + q.v * 3) + 0.18 * cos(tau * 9 * u);
}
