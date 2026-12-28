import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Kind = "lattice" | "orbit" | "courier";
const { sin, cos, PI } = Math;
const day = ["#ecfff6", "#92d6b3", "#148255", "#103932", "#ff9767", "#77ffd0"];
const night = [
  "#6effac",
  "#17cb76",
  "#008654",
  "#02281a",
  "#c4ff96",
  "#dcffed",
];

export function mount(host: HTMLElement, kind: Kind) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 50);
  camera.position.z = 18;
  const key = new T.DirectionalLight(0xfff8ec, 2.25);
  key.position.set(-4, 7, 3);
  const rim = new T.DirectionalLight(0xafffee, 1.5);
  rim.position.set(2, 3, -5);
  const group = new T.Group();
  scene.add(group, key, rim, new T.HemisphereLight(0xffffff, 0xadc3c1, 1.85));
  const geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.14);
  const material = new T.MeshPhongMaterial({
    shininess: 23,
    specular: 0x263832,
  });
  const blocks = new T.InstancedMesh(geometry, material, 128);
  blocks.frustumCulled = false;
  group.add(blocks);
  const rings: T.Mesh<T.TorusGeometry, T.MeshPhongMaterial>[] = [];
  if (kind === "orbit") {
    const loop = new T.TorusGeometry(2.72, 0.038, 8, 96);
    const glass = new T.MeshPhongMaterial({
      transparent: true,
      opacity: 0.73,
      shininess: 70,
    });
    for (let i = 0; i < 3; i++) {
      const ring = new T.Mesh(loop, glass);
      ring.rotation.set(1.15, 0, (i * PI) / 3, "ZXY");
      rings.push(ring);
      group.add(ring);
    }
  }
  const part = new T.Object3D(),
    point = new T.Vector3();
  let palette: T.Color[] = [],
    index = 0,
    recolor = true;
  function cube(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    roll = 0,
    rotation?: T.Euler,
  ) {
    part.position.set(x, y, z);
    part.scale.set(w, h, d);
    if (rotation) part.rotation.copy(rotation);
    else part.rotation.set(0, 0, roll);
    part.updateMatrix();
    blocks.setMatrixAt(index, part.matrix);
    if (recolor) blocks.setColorAt(index, palette[color]);
    index++;
  }
  function lattice(t: number) {
    group.rotation.set(0.54, 0.72 + 0.08 * sin(t * 0.45), 0);
    for (let x = -4; x <= 4; x++)
      for (let z = -4; z <= 4; z++) {
        const radius = Math.hypot(x, z);
        const wave = 0.5 + 0.5 * cos(radius * 1.36 - t * 1.55);
        const h = 0.27 + wave ** 3 * 1.08;
        const accent = (x === -2 && z === 2) || (x === 3 && z === -1);
        cube(
          x * 0.53,
          h / 2 - 0.52,
          z * 0.53,
          0.47,
          h,
          0.47,
          accent ? 4 : radius < 1.6 ? 2 : (x + z) % 3 === 0 ? 1 : 0,
        );
      }
  }
  const nucleus = new T.Euler();
  function orbit(t: number) {
    group.rotation.set(0.14 * sin(t * 0.55), 0.19 * cos(t * 0.4), t * 0.075);
    for (const [i, ring] of rings.entries()) {
      const angle = t * (0.65 + i * 0.13) + 2 * i;
      point
        .set(2.72 * cos(angle), 2.72 * sin(angle), 0)
        .applyQuaternion(ring.quaternion);
      cube(point.x, point.y, point.z, 0.36, 0.36, 0.36, i === 1 ? 4 : 2, angle);
    }
    nucleus.set(0.42, t * 0.32 + 0.6, 0.08);
    const spacing = 0.54 + 0.038 * sin(t * 1.5);
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          point.set(x, y, z).multiplyScalar(spacing).applyEuler(nucleus);
          cube(
            point.x,
            point.y,
            point.z,
            0.46,
            0.46,
            0.46,
            y === 1 ? 0 : x === z ? 2 : 1,
            0,
            nucleus,
          );
        }
  }
  function courier(t: number) {
    group.rotation.set(
      0.24,
      -0.34 + 0.14 * sin(t * 0.95),
      0.035 * sin(t * 1.4),
    );
    const bob = 0.09 * sin(t * 2.1),
      blink = Math.min(1, 0.12 + 12 * (1 - cos(t * 1.65 - 2)));
    cube(0, 0.66 + bob, 0, 3.18, 1.95, 1.83, 1);
    cube(0, 0.65 + bob, 0.86, 2.76, 1.47, 0.34, 3);
    for (const side of [-1, 1]) {
      cube(side * 0.56, 0.68 + bob, 1.05, 0.28, 0.56 * blink, 0.12, 5);
      cube(side * 1.62, 0.61 + bob, 0, 0.3, 0.78, 0.79, 2);
      cube(side * 0.64, -1.82, 0.12, 0.93, 0.48, 1.32, 2);
    }
    cube(0, 1.98 + bob, 0, 0.11, 0.78, 0.11, 3);
    cube(0, 2.39 + bob, 0, 0.44, 0.44, 0.44, 4, t * 0.6);
    cube(0, -1 + bob * 0.5, 0, 2.14, 1.3, 1.44, 0);
    cube(0, -0.94 + bob * 0.5, 0.73, 0.72, 0.29, 0.12, 2);
    cube(-1.39, -1, 0, 0.52, 0.98, 0.75, 1, -0.25);
    const a = 0.45 + 0.39 * sin(t * 3);
    cube(1.38, -0.98, 0, 0.69, 0.51, 0.68, 2);
    cube(
      1.61 + 0.52 * sin(a),
      -0.91 + 0.52 * cos(a),
      0.27,
      0.55,
      1.16,
      0.66,
      1,
      -a,
    );
    for (let i = 0; i < 3; i++) {
      const u = t * 0.75 + (i * 2 * PI) / 3;
      cube(
        2.95 * cos(u),
        -0.18 + 0.42 * sin(2 * u),
        2.05 * sin(u),
        0.22,
        0.22,
        0.22,
        i === 1 ? 4 : 2,
        u,
      );
    }
  }
  const pose = { courier, lattice, orbit }[kind];
  let frame = 0,
    aim = 0,
    tilt = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function draw(now: number) {
    const t = motion.matches ? 0 : now / 1000;
    index = 0;
    pose(t);
    tilt = motion.matches ? 0 : tilt + (aim - tilt) * 0.065;
    group.rotation.y += tilt;
    blocks.count = index;
    blocks.instanceMatrix.needsUpdate = true;
    if (recolor && blocks.instanceColor)
      blocks.instanceColor.needsUpdate = true;
    recolor = false;
    renderer.render(scene, camera);
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const dark = document.documentElement.dataset.theme === "dark";
    palette = (dark ? night : day).map((c) => new T.Color(c));
    recolor = true;
    rings[0]?.material.color.set(dark ? 0x3cff99 : 0x319975);
    const half = Math.max(
      (kind === "courier" ? 3 : kind === "lattice" ? 2.68 : 3.15) / h,
      3.65 / w,
    );
    camera.left = -w * half;
    camera.right = w * half;
    camera.top = h * half;
    camera.bottom = -h * half;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, innerWidth <= 760 ? 1.5 : 2),
    );
    renderer.setSize(w, h, false);
    draw(performance.now());
  }
  function pointer(e: PointerEvent) {
    aim = (e.clientX / innerWidth - 0.5) * 0.4;
  }
  const resize = new ResizeObserver(refresh),
    theme = new MutationObserver(refresh);
  refresh();
  host.append(canvas);
  resize.observe(host);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  motion.addEventListener("change", refresh);
  window.addEventListener("pointermove", pointer);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    theme.disconnect();
    motion.removeEventListener("change", refresh);
    window.removeEventListener("pointermove", pointer);
    canvas.remove();
    blocks.dispose();
    geometry.dispose();
    material.dispose();
    rings[0]?.geometry.dispose();
    rings[0]?.material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
