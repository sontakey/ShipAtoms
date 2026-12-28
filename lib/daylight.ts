import * as T from "three/webgpu";
import {
  attribute,
  normalView,
  positionLocal,
  uniform,
  vec3,
  vec2,
  smoothstep,
} from "three/tsl";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Frame } from "./renderer";

// Batch the machined parts into one indexed draw. Each part carries its own
// pivot so it can travel and contract independently during assembly.
export function daylight(pipeline: boolean) {
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = [],
    pivots: number[] = [],
    stages: number[] = [],
    indices: number[] = [];
  const white = 0xf4f8fa,
    silver = 0xbac9cf,
    graphite = 0x384654,
    gold = 0xf4bb67,
    green = 0x07895e,
    edge = 0x126451;
  let stage = 0;
  function part(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    color: number,
    layer = 0,
  ) {
    const base = positions.length / 3,
      p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      positions.push(x + p.getX(i), y + p.getY(i), z + p.getZ(i));
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
      colors.push(color >> 16, (color >> 8) & 255, color & 255);
      pivots.push(x, y, z, layer);
      stages.push(
        +(stage === 0),
        +(stage <= 1),
        +(stage === 2),
        +(stage === 3),
      );
    }
    for (let i = 0; i < (g.index?.count ?? p.count); i++)
      indices.push(base + (g.index?.getX(i) ?? i));
    g.dispose();
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    l = 0,
    r = 0,
  ) {
    part(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      x,
      y,
      z,
      c,
      l,
    );
  }
  function post(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    l = 0,
  ) {
    part(new T.CylinderGeometry(r, r, h, 24), x, y, z, c, l);
  }
  const signs = [-1, 1];
  {
    // A recessed tray, plated board and open bezel leave the die visible.
    box(0, 0, 0, 7.36, 0.31, 5.52, silver, -1, 0.15);
    box(0, 0.14, 0, 7.28, 0.15, 5.44, white, -1, 0.07);
    box(0, 0.22, 0, 6.68, 0.04, 4.84, 0xcadbd6, -1);
    box(0, -0.04, 0, 7.1, 0.18, 5.22, edge, 0, 0.085);
    box(0, 0.05, 0, 7.08, 0.055, 5.2, green, 0, 0.025);
    const frame = new T.Shape();
    function outline(path: T.Path, w: number, h: number, r: number) {
      path.moveTo(-w + r, -h);
      path.lineTo(w - r, -h);
      path.quadraticCurveTo(w, -h, w, -h + r);
      path.lineTo(w, h - r);
      path.quadraticCurveTo(w, h, w - r, h);
      path.lineTo(-w + r, h);
      path.quadraticCurveTo(-w, h, -w, h - r);
      path.lineTo(-w, -h + r);
      path.quadraticCurveTo(-w, -h, -w + r, -h);
    }
    outline(frame, 3.62, 2.7, 0.38);
    const hole = new T.Path();
    outline(hole, 3.02, 2.12, 0.32);
    frame.holes.push(hole);
    part(
      new T.ExtrudeGeometry(frame, {
        depth: 0.19,
        bevelSize: 0.045,
        bevelThickness: 0.045,
        bevelSegments: 3,
        curveSegments: 6,
      }).rotateX(-Math.PI / 2),
      0,
      0,
      0,
      white,
      1,
    );
    for (const s of signs) {
      for (const t of signs) {
        const x = s * 3.27,
          z = t * 2.36;
        post(x, 0.54, z, 0.145, 0.65, gold, -1);
        post(x, 0.88, z, 0.09, 0.035, graphite, -1);
        post(x, 0.09, z, 0.185, 0.04, gold);
        post(x, 0.12, z, 0.104, 0.04, graphite);
        const top = 0.2;
        post(x, top, z, 0.166, 0.035, silver, 1);
        post(x, top + 0.02, z, 0.094, 0.04, graphite, 1);
        post(x, top + 0.04, z, 0.055, 0.02, gold, 1);
        box(s * 2.24, 0.2, t * 1.58, 0.8, 0.24, 0.65, graphite, 0, 0.045);
        for (let k = -2; k <= 2; k++)
          box(s * 2.24 + k * 0.13, 0.15, t * 1.58, 0.066, 0.1, 0.86, silver);
      }
      for (let i = -10; i <= 10; i++) {
        const x = i * 0.255;
        post(x, 0.09, s * 2.33, 0.084, 0.025, gold);
        post(x, 0.105, s * 2.33, 0.044, 0.015, edge);
        const u = i * 0.128;
        box(u, 0.089, s * 1.25, 0.031, 0.012, 0.54, 0x78d2a4);
        const trace = new T.BoxGeometry(
          0.029,
          0.012,
          Math.hypot(x - u, 0.64),
        ).rotateY(Math.atan2(x - u, s * 0.64));
        part(trace, (x + u) / 2, 0.09, s * 1.84, 0x78d2a4);
      }
      for (let i = -7; i <= 7; i++) {
        const u = i * 0.137;
        box(u, 0.185, s * 1.12, 0.071, 0.13, 0.36, gold);
        box(s * 1.25, 0.185, u, 0.34, 0.13, 0.071, gold);
        box(s * 2.14, 0.09, u, 1.62, 0.014, 0.027, 0x91d5af);
      }
      for (let i = -3; i <= 3; i++) {
        box(s * 2.5, 0.17, i * 0.31, 0.62, 0.16, 0.16, silver);
        box(s * 2.5, 0.19, i * 0.31, 0.38, 0.17, 0.17, graphite);
      }
    }
    box(0, 0.16, 0, 2.29, 0.14, 2.11, 0x134039);
    box(0, 0.36, 0, 2.24, 0.37, 2.04, graphite, 0, 0.08);
    post(-0.83, 0.55, 0.72, 0.079, 0.015, gold);
    for (let i = -2; i <= 2; i++)
      box(0, 0.55, i * 0.105, 0.69 - Math.abs(i) * 0.11, 0.012, 0.04, silver);
    stage = 1;
    for (let i = -6; i <= 6; i++)
      box(i * 0.24, 0.11, 0, 0.114, 0.19, 4.42, white, 1, 0.05);
  }
  stage = 2;
  if (pipeline) {
    // A pixel aperture in three planes previews the opening in the case.
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const ring = Math.max(Math.abs(x), Math.abs(z));
        if (ring === 1) continue;
        const y = ring === 0 ? 1.45 : ring === 2 ? 0.54 : -0.56;
        box(
          x * 0.82,
          y,
          z * 0.82,
          0.76,
          0.72,
          0.76,
          ring === 0 ? 0xffa16d : ring === 2 ? 0x219762 : 0xa9d8bd,
          0,
          0.095,
        );
        if (ring === 3 && Math.abs(x) === 3 && Math.abs(z) === 3)
          box(x * 0.82, 0.57, z * 0.82, 0.28, 0.28, 0.28, 0xffba89, 0, 0.045);
      }
  } else
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          const x = i * 2.25,
            y = j * 2.05,
            z = k * 2.25;
          part(
            new T.SphereGeometry(0.565, 32, 20),
            x,
            y,
            z,
            (i + j + k) % 2 === 0 ? green : white,
          );
          if (i < 1) box(x + 1.125, y, z, 2.25, 0.102, 0.102, silver);
          if (j < 1) post(x, y + 1.025, z, 0.062, 2.05, silver);
          if (k < 1) box(x, y, z + 1.125, 0.102, 0.102, 2.25, silver);
        }
  if (!pipeline) {
    stage = 3;
    for (let i = -1; i <= 1; i++) {
      const y = i * 1.99;
      box(0, y, 0, 5.86, 0.73, 4.1, graphite, 0, 0.14);
      box(0, y + 0.36, 0, 5.55, 0.1, 3.81, white, 0, 0.045);
      for (const s of signs)
        for (let j = -8; j <= 8; j++)
          box(j * 0.298, y, s * 2.11, 0.15, 0.36, 0.22, gold);
      for (let j = 0; j < 9; j++)
        part(
          new T.TorusGeometry(0.42 + j * 0.14, 0.037, 6, 64).rotateX(
            Math.PI / 2,
          ),
          0,
          y + 0.43,
          0,
          j % 3 ? green : gold,
        );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setIndex(indices);
  for (const [key, data, size] of [
    ["position", positions, 3],
    ["normal", normals, 3],
    ["pivot", pivots, 4],
    ["stageMask", stages, 4],
  ] as const)
    geo.setAttribute(key, new T.Float32BufferAttribute(data, size));
  geo.setAttribute("finish", new T.Uint8BufferAttribute(colors, 3, true));
  const mat = new T.MeshBasicNodeMaterial();
  const weights = uniform(new T.Vector4()),
    gap = uniform(1),
    impact = uniform(new T.Vector4());
  const right = uniform(new T.Vector3()),
    up = uniform(new T.Vector3());
  const pivot = attribute("pivot", "vec4"),
    w = attribute("stageMask", "vec4").dot(weights);
  const center = pivot.xyz.add(vec3(0, pivot.w.mul(gap), 0));
  const pos = center
    .mul(w.mul(0.55).add(0.45))
    .add(positionLocal.sub(pivot.xyz).mul(w));
  const delta = vec2(pos.dot(right), pos.dot(up)).sub(impact.xy);
  const distance = delta.length();
  const kick = smoothstep(0, 1.15, distance.sub(impact.w).abs())
    .oneMinus()
    .mul(impact.z)
    .div(distance.add(0.14));
  mat.positionNode = pos
    .add(right.mul(delta.x.mul(kick)))
    .add(up.mul(delta.y.mul(kick)));
  const key = normalView.dot(vec3(-0.45, 0.78, 0.43)).max(0);
  const gloss = normalView
    .dot(vec3(-0.32, 0.58, 0.75))
    .max(0)
    .pow(22);
  // Broad softbox falloff and occlusion under the board and central package.
  const surface = positionLocal.xz;
  const shade = smoothstep(0.7, 4.3, surface.length());
  const tray = pivot.w.lessThan(-0.5).and(positionLocal.y.lessThan(0.25));
  const board = positionLocal.y
    .sub(0.0775)
    .abs()
    .lessThan(0.002)
    .and(pivot.w.equal(0));
  const underChip = surface.abs().sub(vec2(1.13, 1.06)).max(0).length();
  const occlusion = tray.select(
    shade.mul(0.29).add(0.7),
    board.select(smoothstep(0, 0.48, underChip).mul(0.4).add(0.6), 1),
  );
  const softbox = positionLocal.x
    .mul(-0.028)
    .add(positionLocal.z.mul(-0.018))
    .add(0.99);
  mat.colorNode = attribute("finish", "vec3")
    .mul(key.mul(0.48).add(0.56))
    .mul(occlusion)
    .mul(softbox)
    .add(gloss.mul(0.25))
    .add(normalView.z.oneMinus().pow(3).mul(0.12));
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return {
    mesh,
    update(f: Frame) {
      mesh.rotation.set(f.pitch, f.yaw, 0, "XYZ");
      if (f.hero) {
        weights.value.fromArray(f.hero.weights);
        const { x, y, strength, wave } = f.hero;
        impact.value.set(x, y, strength, wave);
        const a = Math.sin(f.yaw),
          b = Math.sin(f.pitch),
          c = Math.cos(f.yaw);
        right.value.set(c, 0, a);
        up.value.set(a * b, Math.cos(f.pitch), -c * b);
      } else weights.value.set(0, f.phase, 1 - f.phase, 0);
      gap.value = f.hero ? 2.24 - 0.52 * f.hero.weights[1] : f.spread + 0.69;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
