import * as T from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { studioRenderer } from "./renderer";
import { devices, phases } from "./construction";

const palette = [
  0xf5f7f2, 0x102e29, 0x6fa18b, 0xf08a5d, 0x0f3d2e, 0x134e3a, 0xe5ae5b,
  0x385a50, 0x6ee7b7, 0x4ade80,
].map((c) => new T.Color(c));
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const cycle = 9;
const poses = [
  // pitch, yaw, cell size in a ten-unit viewport
  [0.31, 0.53, 0.256],
  [0.29, -0.52, 0.291],
  [0.18, 0.32, 0.139],
  [0.79, 0.59, 0.151],
];

function product(bytes: Int8Array, index: number) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += 4) {
    const x = bytes[i],
      y = bytes[i + 1],
      z = bytes[i + 2],
      color = bytes[i + 3];
    const noise = ((i * 137) % 997) / 997;
    const h = y * poses[index][2];
    parts.push({
      x,
      y,
      z,
      color,
      delay: clamp(0.42 + h * 0.108 + 0.19 * noise),
      noise,
    });
  }
  return parts;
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
  const models = await Promise.all(
    devices.map(async ([slug], index) => {
      const response = await fetch("/models/bricks/" + slug + ".bin", {
        signal,
      });
      if (!response.ok) throw Error(slug);
      return product(new Int8Array(await response.arrayBuffer()), index);
    }),
  );
  if (signal.aborted) return;
  const canvas = Object.assign(document.createElement("canvas"), {
    renderedFrames: 0,
  });
  const { renderer, backend } = await studioRenderer(canvas, !navigator.gpu);
  if (signal.aborted) {
    renderer.dispose();
    return;
  }
  canvas.dataset.renderer = backend;
  host.append(canvas);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  camera.position.z = 20;
  const key = new T.DirectionalLight(0xfff4dc, 2.35),
    rim = new T.DirectionalLight(0xcaffec, 1.35);
  key.position.set(-4, 7, 4);
  rim.position.set(3, 5, -4);
  scene.add(key, rim, new T.HemisphereLight(0xfaffff, 0x8ab8a3, 1.57));
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.19);
  rounded.deleteAttribute("uv");
  const geometry = mergeVertices(rounded);
  rounded.dispose();
  const material = new T.MeshStandardMaterial({ roughness: 0.94 });
  const mesh = new T.InstancedMesh(
    geometry,
    material,
    Math.max(...models.map((m) => m.length)) + 650,
  );
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const matrix = new T.Matrix4(),
    rotation = new T.Matrix4(),
    tint = new T.Color(),
    pcb = circuit();
  let count = 0;
  function brick(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    light = 1,
  ) {
    matrix.makeScale(w, h, d).setPosition(x, y, z).premultiply(rotation);
    mesh.setMatrixAt(count, matrix);
    mesh.setColorAt(count++, tint.copy(palette[c]).multiplyScalar(light));
  }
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
    const [pitch, yaw, unit] = poses[index];
    count = 0;
    const orbit =
      t < 2 ? 1 - smooth((t - 0.38) / 1.58) : smooth((t - 8.1) / 0.9);
    rotation.identity();
    for (let i = 0; i < 112 && orbit > 0; i++) {
      const lane = i % 2 ? 1 : -1;
      const a = i * 0.101 + orbit * 4.2 + lane * 1.54,
        r = (3.9 + Math.sin(i * 81) * 0.35) * orbit;
      const s = (0.105 + (0.19 * (i % 7)) / 6) * smooth(orbit * 4);
      brick(
        Math.sin(a) * r,
        (Math.cos(a) * 1.5 +
          lane * ((i / 112) * 3 - 1.5) +
          0.34 * Math.sin(61 * i)) *
          orbit,
        Math.cos(a) * r,
        s,
        s,
        s,
        i % 9 === 0 ? 3 : i % 3 ? 8 : 9,
        1.35,
      );
    }
    if (t > 0.22 && t < 3.95) {
      rotation.makeRotationFromEuler(new T.Euler(0.72, -0.67 + 0.11 * t, 0));
      for (const [x, y, z, c, w, h, d] of pcb) {
        const u = smooth(
          (t - 0.22 - 0.078 * Math.hypot(x, z) - y * 0.73) / 0.58,
        );
        const size = 0.425 * u * (1 - smooth((t - 2.8) / 1.15));
        if (size > 0)
          brick(
            x * size,
            y * size + 1.2 * (1 - u),
            z * size,
            w * size,
            h * size,
            d * size,
            c,
            c === 4 ? 1.65 : 1,
          );
      }
    }
    if (t >= 2.65) {
      rotation.makeRotationFromEuler(
        new T.Euler(pitch, yaw + 0.105 * Math.sin((t - 5) * 1.24), 0),
      );
      const lift = 0.09 * Math.sin(t * 2.6) - (index === 3 ? 0.32 : 0);
      for (const { x, y, z, color, delay, noise } of models[index]) {
        const progress = clamp((t - 2.65 - delay * 1.32) / 0.68);
        // Peel off one row at a time so dense surfaces never burst into a cloud.
        const out = smooth((t - 8.1 - (1 - delay) * 0.65) / 0.25);
        if (!progress || out === 1) continue;
        const fall = (1 - progress) ** 3 * Math.cos(progress * 6);
        const size = unit * 1.012 * smooth(progress * 2) * (1 - out);
        let c = color,
          light = 0.93 + 0.07 * noise;
        // Software graphics only on the registered LCD surfaces.
        if (c === 4) {
          const blink = Math.abs(t - 6.14) < 0.09;
          if (
            (Math.abs(x) === 4 && Math.abs(y - 4) < (blink ? 1 : 2)) ||
            (y === 1 && Math.abs(x) <= 1)
          ) {
            c = 8;
            light = 1.9;
          }
        } else if (
          c === 5 &&
          Math.abs(y) <= Math.round(2 + 1.6 * Math.sin(0.95 * x + t * 4)) &&
          x % 2 === 0
        ) {
          c = x === 0 ? 3 : 9;
          light = 1.6;
        }
        if (out > 0.16) {
          c = noise < 0.09 ? 3 : 8;
          light = 1.4;
        }
        brick(
          x * unit * (1 + 0.32 * out) + fall * (noise - 0.5) * 4,
          y * unit + lift + fall * 2.7 + out * (1 + noise),
          z * unit * (1 + 0.32 * out),
          size,
          size,
          size,
          c,
          light,
        );
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.renderedFrames++;
    if (previous !== index + phase) {
      previous = index + phase;
      canvas.dataset.draws = String(renderer.info.render.drawCalls);
      canvas.dataset.vertices = String(
        count * geometry.attributes.position.count,
      );
      report(index, phase);
    }
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    frame = 0,
    last = 0,
    elapsed = 0;
  function tick(now: number) {
    frame = 0;
    if (!visible || document.visibilityState === "hidden") return;
    if (last) elapsed += (now - last) / 1000;
    last = now;
    draw(reduced.matches ? 5 : elapsed);
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = 0;
    frame = requestAnimationFrame(tick);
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
    const half = Math.max(5, (5 * h) / w);
    camera.top = half + (w < 650 ? 0.45 : 0);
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
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    },
    { once: true },
  );
}
