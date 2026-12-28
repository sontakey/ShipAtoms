import { gunzipSync } from "fflate";
import {
  attribute,
  normalLocal,
  positionLocal,
  smoothstep,
  transformNormalToView,
  uniform,
  vec2,
  vec3,
} from "three/tsl";
import * as T from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { studioRenderer } from "./renderer";
import { devices, phases } from "./construction";

const palette = [
  0xf6f5ed, 0x102e29, 0x8ab8a3, 0xf08a5d, 0x0a3b2d, 0x18634b, 0xe5ae5b,
  0x45685b, 0x6ee7b7, 0x4ade80, 0x081719, 0x569680,
].map((c) => new T.Color(c));
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const cycle = 9;
const poses = [
  // pitch, yaw, cell size in a ten-unit viewport
  [0.48, 0.54, 0.222],
  [0.32, -0.64, 0.15],
  [0.28, 0.35, 0.18],
  [0.79, 0.59, 0.164],
];

// The bake stores original CAD contours in thousandths of a model unit.
// Each XYZ triplet is followed by a normal, material ID and ambient term.
function product(bytes: Uint8Array, index: number) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const count = bytes.length / 11;
  const xyz = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3),
    normals = new Float32Array(count * 3);
  const finish = new Float32Array(count),
    display = new Float32Array(count);
  const unit = poses[index][2];
  const cell = [0.58, 0.47, 0.52, 0.53][index];

  for (let i = 0; i < count; i++) {
    const offset = i * 11,
      kind = bytes[offset + 9];
    for (let j = 0; j < 3; j++) {
      xyz[i * 3 + j] = (view.getInt16(offset + j * 2, true) * unit) / 1000;
      normals[i * 3 + j] = view.getInt8(offset + 6 + j) / 127;
    }
    const ao = bytes[offset + 10] / 255;
    // A brushed sage finish keeps Reachy’s thin wires visible on dark stages.
    const color = palette[index === 2 && kind === 7 ? 2 : kind];
    rgb.set([color.r * ao, color.g * ao, color.b * ao], i * 3);
    finish[i] = kind === 0 || kind === 11 || kind === 5 ? 1 : 0;
    display[i] = kind === 4 ? 1 : 0;
  }
  // Intersect parallel grid lines with the CAD triangles. The active row
  // covers the cross-section even on a flat panel with only four vertices.
  const columns = new Map<number, number[]>();
  for (let i = 0; i < xyz.length; i += 9) {
    const ax = xyz[i] / cell,
      ay = xyz[i + 1] / cell,
      az = xyz[i + 2] / cell;
    const bx = xyz[i + 3] / cell,
      by = xyz[i + 4] / cell,
      bz = xyz[i + 5] / cell;
    const cx = xyz[i + 6] / cell,
      cy = xyz[i + 7] / cell,
      cz = xyz[i + 8] / cell;
    const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(det) < 1e-6) continue;
    for (
      let x = Math.ceil(Math.min(ax, bx, cx));
      x <= Math.max(ax, bx, cx);
      x++
    )
      for (
        let y = Math.ceil(Math.min(ay, by, cy));
        y <= Math.max(ay, by, cy);
        y++
      ) {
        const u = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / det;
        const v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / det;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const z = u * az + v * bz + (1 - u - v) * cz;
        const key = y * 100 + x,
          kind = bytes[(i / 9) * 33 + 9];
        const col = columns.get(key);
        if (!col) columns.set(key, [x, y, z, z, kind]);
        else {
          col[2] = Math.min(z, col[2]);
          if (z > col[3]) {
            col[3] = z;
            col[4] = kind;
          }
        }
      }
  }
  const rows: number[][] = [];
  for (const [x, y, min, max, c] of columns.values()) {
    const lo = Math.round(min),
      hi = Math.round(max);
    for (let z = lo; z <= hi; z++)
      rows.push([
        x * cell,
        y * cell,
        z * cell,
        z === hi ? c : index === 3 ? 11 : 0,
      ]);
  }
  rows.sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]);
  const geo = new T.BufferGeometry();
  for (const [name, array, width] of [
    ["position", xyz, 3],
    ["normal", normals, 3],
    ["clay", rgb, 3],
    ["seams", finish, 1],
    ["lcd", display, 1],
  ] as const)
    geo.setAttribute(name, new T.BufferAttribute(array, width));
  const cut = uniform(6),
    blink = uniform(1);
  const mat = new T.MeshStandardNodeMaterial();
  mat.roughness = 0.91;
  mat.side = T.DoubleSide;
  // Round the outer edges of each regular cut, retaining the source curves
  // between cuts. Leave optical surfaces, connectors and rotor uninterrupted.
  const p = positionLocal;
  const q = p.div(cell).add(0.5).fract().sub(0.5);
  const normal = normalLocal.normalize();
  const tangent = normal.abs().oneMinus().smoothstep(0.03, 0.46);
  const seam = attribute("seams", "float");
  const edge = smoothstep(0.36, 0.5, q.abs()).mul(tangent).mul(seam);
  const depth = edge.x.max(edge.y).max(edge.z);
  const bevel = normal.add(q.sign().mul(edge).mul(0.46)).normalize();
  mat.normalNode = transformNormalToView(bevel);
  const base = attribute("clay", "vec3").mul(depth.mul(0.21).oneMinus());
  const face = p.xy.div(unit).sub(vec2(0.15, 3.45));
  const eye = face.x
    .abs()
    .sub(4)
    .abs()
    .sub(0.6)
    .max(face.y.sub(1.35).abs().sub(blink.mul(1.52)));
  const mouth = face.x.abs().sub(1.68).max(face.y.add(1.08).abs().sub(0.34));
  const pixels = smoothstep(0, 0.15, eye.min(mouth))
    .oneMinus()
    .mul(attribute("lcd", "float"));
  mat.colorNode = base;
  mat.emissiveNode = vec3(0.18, 1.12, 0.62).mul(pixels);
  const corner = face.abs().sub(8.38).max(0).length();
  mat.maskNode = p.y
    .lessThanEqual(cut)
    .and(corner.mul(attribute("lcd", "float")).lessThan(1.07));
  geo.computeBoundingBox();
  const body = new T.Mesh(geo, mat);
  return { body, cut, blink, cell, rows };
}
// An illustrative PCB shared by all four builds, independent of product internals.
function circuit() {
  const board: number[][] = [];
  for (let x = -8; x <= 8; x++)
    for (let z = -5; z <= 5; z++) {
      board.push([x, 0, z, 4, 0.99, 0.55, 0.99]);
      if (Math.abs(x) < 3 && Math.abs(z) < 3)
        board.push([x, 0.62, z, 1, 0.99, 0.65, 0.99]);
      else if (Math.abs(z) <= 2) board.push([x, 0.32, z, 6, 1, 0.11, 0.14]);
      else if (Math.abs(x) <= 2) board.push([x, 0.32, z, 6, 0.14, 0.11, 1]);
      else if (Math.abs(z) === 5) board.push([x, 0.34, z, 6, 0.48, 0.14, 0.55]);
      else if (Math.abs(x) === 6) board.push([x, 0.53, z, 7, 1.3, 0.49, 0.69]);
    }
  return board;
}

export async function mount(
  host: HTMLElement,
  signal: AbortSignal,
  report: (index: number, phase: keyof typeof phases) => void,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  async function load(index: number) {
    const [slug] = devices[index];
    const response = await fetch("/models/bricks/" + slug + ".bin", {
      signal,
    });
    if (!response.ok) throw Error(slug);
    return product(
      gunzipSync(new Uint8Array(await response.arrayBuffer())),
      index,
    );
  }
  const models = [await load(0)];
  if (signal.aborted) return;
  async function start(forceWebGL: boolean) {
    // A failed WebGPU context can leave the canvas locked to that backend.
    const canvas = Object.assign(document.createElement("canvas"), {
      renderedFrames: 0,
    });
    return { canvas, ...(await studioRenderer(canvas, forceWebGL)) };
  }
  const webGPU = !!navigator.gpu;
  const { canvas, renderer, backend } = await start(!webGPU).catch((error) => {
    if (!webGPU || signal.aborted) throw error;
    return start(true);
  });
  if (signal.aborted) {
    renderer.dispose();
    return;
  }
  canvas.dataset.renderer = backend;
  host.append(canvas);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  camera.position.z = 20;
  for (const m of models) scene.add(m.body);
  const key = new T.DirectionalLight(0xfff6e6, 2.22),
    rim = new T.DirectionalLight(0xb4ffdf, 0.98);
  key.position.set(4, 7, 5);
  rim.position.set(3, 5, -4);
  scene.add(key, rim, new T.HemisphereLight(0xfaffff, 0xa8bcb1, 1.74));
  const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.125);
  rounded.deleteAttribute("uv");
  const geometry = mergeVertices(rounded);
  rounded.dispose();
  const material = new T.MeshStandardMaterial({ roughness: 1 });
  const mesh = new T.InstancedMesh(geometry, material, 2048);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const matrix = new T.Matrix4(),
    rotation = new T.Matrix4(),
    tint = new T.Color(),
    pcb = circuit();
  let count = 0;
  const pos = new T.Vector3(),
    target = new T.Vector3(),
    angles = new T.Euler();
  let previous = "";
  function draw(seconds: number) {
    const index = Math.floor(seconds / cycle) % models.length,
      t = seconds % cycle;
    const phase =
      t < 1.55
        ? "bits"
        : t < 2.65
          ? "pcb"
          : t < 4.65
            ? "assembly"
            : t < 8.1
              ? "hold"
              : "scatter";
    const [pitch, yaw] = poses[index];
    count = 0;
    const boardRotation = new T.Euler(0.72, -0.63 + 0.1 * Math.min(t, 3.9), 0);
    const pose = new T.Euler(pitch, yaw + 0.085 * Math.sin((t - 5) * 1.24), 0);
    const lift = 0.085 * Math.sin(t * 2.6) - (index === 3 ? 0.33 : 0);
    const model = models[index],
      { body, cell, rows } = model;
    const bottom = body.geometry.boundingBox!.min.y - cell,
      top = body.geometry.boundingBox!.max.y + cell;
    const scatter = t >= 8.1;
    const progress = scatter
      ? 1 - clamp((t - 8.1) / 0.72)
      : clamp((t - 2.65) / 1.98);
    const level = T.MathUtils.lerp(bottom, top, progress);
    for (const m of models) m.body.visible = m === model && progress > 0;
    body.rotation.copy(pose);
    body.position.set(0, lift, 0);
    model.cut.value = level;
    model.blink.value = 1 - 0.91 * smooth(1 - Math.abs(t - 6.12) / 0.14);
    const slots = 72;
    const spin = (scatter ? t - 9 : t) * 1.6;
    function orbit(i: number) {
      const a = (i * Math.PI * 2) / slots + spin,
        r = 3.82 + 0.32 * Math.sin(a * 3);
      return target.set(
        Math.cos(a) * r,
        1.8 * Math.sin(a) + 0.35 * Math.sin(2 * a),
        2 * Math.sin(a),
      );
    }
    function put(w: number, h: number, d: number) {
      matrix.makeScale(w, h, d).premultiply(rotation).setPosition(pos);
      mesh.setMatrixAt(count, matrix);
      mesh.setColorAt(count++, tint);
    }
    // Keep the board intact while the lower shell builds up around it.
    // Each circuit column then slides into the closing course of bricks.
    if (t < 4.15) {
      for (let i = 0; i < pcb.length; i++) {
        const [x, y, z, c, w, h, d] = pcb[i],
          slot = i % slots;
        const land = smooth(
          (t - 0.12 - 0.072 * Math.hypot(x, z) - 0.41 * y) / 0.78,
        );
        if (land === 0 && i >= slots) continue;
        const embed = smooth((t - 2.97 - 0.009 * Math.abs(x)) / 0.64);
        const base = 0.46 * (1 - embed);
        const bit = 0.145 + (0.105 * (slot % 7)) / 6;
        pos.set(x * base, y * base, z * base).applyEuler(boardRotation);
        pos.lerp(orbit(slot), 1 - land);
        rotation.makeRotationFromEuler(
          angles.set(boardRotation.x * land, boardRotation.y * land, 0),
        );
        tint
          .copy(palette[slot % 8 === 0 ? 3 : slot % 3 ? 8 : 9])
          .lerp(palette[c], land);
        const dim = (v: number) => T.MathUtils.lerp(bit, v * base, land);
        if (base > 0) put(dim(w), dim(h), dim(d));
      }
    }
    // The top course is physical rounded cubes. It seats into the exact CAD
    // surface below, with all bricks in a row following the same short arc.
    if (progress > 0 && progress < 1) {
      rotation.makeRotationFromEuler(pose);
      for (const [x, y, z, c] of rows) {
        const distance = (y - level) / cell;
        if (distance < -0.72 || distance > 1.15) continue;
        const u = smooth((distance - 0.08) / 1.07);
        const size = cell * 0.984 * (1 - u) * smooth((distance + 0.72) / 0.26);
        if (size < 0.01) continue;
        pos
          .set(
            x * (1 - 0.055 * u),
            y + cell * (0.85 * u - 0.11 * Math.sin(u * 6)),
            z * (1 - 0.055 * u),
          )
          .applyEuler(pose);
        pos.y += lift;
        tint.copy(palette[c]).lerp(palette[8], scatter ? u : 0.13 * u);
        put(size, size, size);
      }
    }
    if (scatter) {
      rotation.identity();
      for (let slot = 0; slot < slots; slot++) {
        const anchor = rows[Math.floor(((slot + 0.5) * rows.length) / slots)];
        const u = smooth((t - 8.1 - 0.69 * (1 - slot / (slots - 1))) / 0.21);
        if (!u) continue;
        pos.set(anchor[0], anchor[1], anchor[2]).applyEuler(pose);
        pos.y += lift;
        pos.lerp(orbit(slot), u);
        const size = (0.145 + (0.105 * (slot % 7)) / 6) * smooth(u * 4);
        tint.copy(palette[slot % 8 === 0 ? 3 : slot % 3 ? 8 : 9]);
        put(size, size, size);
      }
    }
    mesh.visible = count > 0;
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (count) mesh.instanceColor!.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.renderedFrames++;
    canvas.dataset.loaded = String(models.length);
    if (previous !== index + phase) {
      previous = index + phase;
      canvas.dataset.draws = String(renderer.info.render.drawCalls);
      canvas.dataset.vertices = String(
        count * geometry.attributes.position.count +
          (body.visible ? body.geometry.attributes.position.count : 0),
      );
      report(index, phase);
    }
  }
  // First paint only needs StackChan. Load the other three in order and
  // keep looping available devices if a later asset fails to arrive.
  let loading = false;
  async function preload() {
    if (loading || reduced.matches || signal.aborted) return;
    loading = true;
    try {
      while (
        models.length < devices.length &&
        !signal.aborted &&
        !reduced.matches
      ) {
        const next = await load(models.length);
        if (signal.aborted) {
          next.body.geometry.dispose();
          next.body.material.dispose();
          return;
        }
        next.body.visible = false;
        models.push(next);
        scene.add(next.body);
      }
    } finally {
      loading = false;
    }
  }
  let visible = false,
    frame = 0,
    last = 0,
    elapsed = 0;
  function tick(now: number) {
    frame = 0;
    if (!visible || document.visibilityState === "hidden") return;
    if (last) elapsed += (now - last) / 1000;
    last = now;
    if (elapsed >= cycle * models.length) elapsed %= cycle * models.length;
    draw(reduced.matches ? 5 : elapsed);
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = 0;
    frame = requestAnimationFrame(tick);
    if (visible)
      void preload().catch(() => {
        /* Retry at the next visibility change. */
      });
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restart();
  });
  visibility.observe(host);
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(w, h, false);
    const half = Math.max(w < 770 ? 5.85 : 5, (5.55 * h) / w);
    camera.top = half + (w < 770 ? 0.92 : 0);
    camera.bottom = camera.top - 2 * half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    restart();
  });
  resize.observe(host);
  document.addEventListener("visibilitychange", restart, { signal });
  reduced.addEventListener("change", restart, { signal });
  signal.addEventListener(
    "abort",
    () => {
      visibility.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      for (const { body } of models) {
        body.geometry.dispose();
        body.material.dispose();
      }
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    },
    { once: true },
  );
}
