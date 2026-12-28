import * as T from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { studioRenderer } from "./renderer";
import { devices, phases } from "./construction";

const palette = [
  0xfff9ea, 0x102e29, 0x6fa18b, 0xf08a5d, 0x0a3429, 0x134e3a, 0xe5ae5b,
  0x385a50, 0x6ee7b7, 0x4ade80,
].map((c) => new T.Color(c));
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const cycle = 9;
const poses = [
  // pitch, yaw, cell size in a ten-unit viewport
  [0.245, 0.36, 0.248],
  [0.145, -0.48, 0.153],
  [0.16, 0.32, 0.176],
  [0.79, 0.59, 0.164],
];

function product(bytes: Int8Array, index: number) {
  const parts = [];
  for (let i = 0; i < bytes.length; i += 7) {
    const x = bytes[i],
      y = bytes[i + 1],
      z = bytes[i + 2],
      color = bytes[i + 3];
    const w = bytes[i + 4],
      height = bytes[i + 5],
      d = bytes[i + 6];
    const noise = ((i * 137) % 997) / 997;
    const h = y * poses[index][2];
    parts.push({
      x: x + (w - 1) / 2,
      y: y + (height - 1) / 2,
      z: z + (d - 1) / 2,
      w,
      h: height,
      d,
      color,
      delay: clamp(
        0.475 + h * 0.103 + 0.055 * noise + 0.06 * x * poses[index][2],
      ),
    });
  }
  // Consecutive rows leave together. Each row condenses into a single light
  // before crossing the stage, even on the much denser Jetson mesh.
  return parts.sort((a, b) => a.delay - b.delay);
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
  // The outside pads split into enclosure bricks first, leaving the chip
  // in the middle of the emerging shell until the last rows lock in.
  return board.sort((a, b) => Math.hypot(b[0], b[2]) - Math.hypot(a[0], a[2]));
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
  const key = new T.DirectionalLight(0xfff4dc, 1.92),
    rim = new T.DirectionalLight(0xb4ffdf, 0.98);
  key.position.set(-4, 7, 4);
  rim.position.set(3, 5, -4);
  scene.add(key, rim, new T.HemisphereLight(0xfaffff, 0x6fa18b, 1.82));
  const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.125);
  rounded.deleteAttribute("uv");
  const geometry = mergeVertices(rounded);
  rounded.dispose();
  const normals = geometry.attributes.normal;
  const colors = [];
  for (let i = 0; i < normals.count; i++) {
    const shade = new T.Color(0xfffbef).lerp(
      new T.Color(0x78b59a),
      Math.abs(normals.getX(i)) ** 2 * 0.9,
    );
    colors.push(shade.r, shade.g, shade.b);
  }
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const material = new T.MeshStandardMaterial({
    roughness: 1,
    vertexColors: true,
  });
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
  const pos = new T.Vector3(),
    to = new T.Vector3(),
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
    const [pitch, yaw, unit] = poses[index];
    count = 0;
    const boardRotation = new T.Euler(0.72, -0.63 + 0.1 * Math.min(t, 3.9), 0);
    const pose = new T.Euler(pitch, yaw + 0.085 * Math.sin((t - 5) * 1.24), 0);
    const lift = 0.085 * Math.sin(t * 2.6) - (index === 3 ? 0.33 : 0);
    const parts = models[index];
    // Every orbit slot fans out into board pads, then bricks. Reverse the
    // mapping on exit. Slots are independent of device size at the seam.
    const scatter = t >= 8.1;
    const spin = (scatter ? t - 9 : t) * 1.52;
    const slots = 72;
    const occupied = new Set<number>();
    for (let i = 0; i < parts.length; i++) {
      const { x, y, z, color, w, h, d, delay } = parts[i];
      const tile = Math.floor((i * pcb.length) / parts.length);
      const slot = scatter
        ? Math.floor((i * slots) / parts.length)
        : Math.floor((tile * slots) / pcb.length);
      const [bx, by, bz, bc, bw, bh, bd] = pcb[tile];
      const arrival = smooth(
        (t - 0.12 - 0.076 * Math.hypot(bx, bz) - by * 0.49) / 0.79,
      );
      const u = clamp((t - 2.65 - delay * 1.46) / 0.54);
      const build =
        smooth(u) +
        0.048 * Math.sin(u * Math.PI * 2 - Math.PI) * Math.sin(u * Math.PI);
      const release = clamp((t - 8.1 - (1 - slot / (slots - 1)) * 0.55) / 0.35);
      const gather = smooth(release / 0.3);
      const leave = smooth((release - 0.3) / 0.7);
      // Draw co-located bricks once. Each branch splits at the exact same
      // coordinate, with matching dimensions, color and orientation.
      if (!u || gather === 1) {
        const id = arrival === 0 || gather === 1 ? slot : slots + tile;
        if (occupied.has(id)) continue;
        occupied.add(id);
      }
      const a = (slot * Math.PI * 2) / slots + spin;
      const r = 3.8 + 0.37 * Math.sin(3 * a);
      const ox = r * Math.cos(a),
        oy = 1.68 * Math.sin(a) + 0.5 * Math.sin(2 * a),
        oz = 2.1 * Math.sin(a);
      const bit = 0.145 + (0.105 * (slot % 7)) / 6;
      const glow = slot % 8 === 0 ? 3 : slot % 3 ? 8 : 9;
      const base = 0.46;
      pos.set(bx * base, by * base, bz * base).applyEuler(boardRotation);
      to.set(x * unit, y * unit + lift, z * unit).applyEuler(pose);
      pos.lerp(to, build);
      pos.y += Math.sin(Math.PI * u) * 0.72;
      if (release) {
        const anchor = parts[Math.floor(((slot + 0.5) * parts.length) / slots)];
        target
          .set(anchor.x * unit, anchor.y * unit + lift, anchor.z * unit)
          .applyEuler(pose);
        pos.lerp(target, gather);
      }
      pos.lerp(target.set(ox, oy, oz), scatter ? leave : 1 - arrival);
      const stream = scatter ? gather : 1 - arrival;
      const size = unit * 1.006;
      const turn = smooth(u);
      const dim = (board: number, cell: number) =>
        T.MathUtils.lerp(
          T.MathUtils.lerp(board * base, cell * size, turn),
          bit,
          stream,
        );
      let c = color;
      if (index === 2 && y > 10 && color === 7) c = 2;
      if (color === 4) {
        const blink = Math.abs(t - 6.14) < 0.09;
        if (
          (Math.abs(x) === 4 && Math.abs(y - 5) < (blink ? 1 : 2)) ||
          (y === 1 && Math.abs(x) <= 1)
        )
          c = 8;
        if (Math.abs(x - 0.5) > 8.5 && Math.abs(y - 3.5) > 8.5) c = 0;
      }
      const rgb = tint
        .copy(palette[bc])
        .lerp(palette[c], smooth(u * 2))
        .lerp(palette[glow], smooth(stream * 2));
      if (c === 8 && u === 1) rgb.multiplyScalar(1.85 - 0.85 * stream);

      rotation.makeRotationFromEuler(
        angles.set(
          T.MathUtils.lerp(boardRotation.x, pose.x, turn) * (1 - stream),
          T.MathUtils.lerp(boardRotation.y, pose.y, turn) * (1 - stream),
          0,
        ),
      );
      matrix
        .makeScale(dim(bw, w), dim(bh, h), dim(bd, d))
        .premultiply(rotation)
        .setPosition(pos);
      mesh.setMatrixAt(count, matrix);
      mesh.setColorAt(count++, rgb);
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
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    },
    { once: true },
  );
}
