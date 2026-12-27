// Adapted from Pollen Robotics duck.js and constants.js, Apache-2.0.
// See public/models/microduck/ATTRIBUTION.txt. Motions are illustrative.
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { VARIANTS, meshMaterialsFor } from "./variants";
type XYZ = [number, number, number];
type Transform = { pos: XYZ; quat: [number, number, number, number] };
type Body = Transform & {
  name: string;
  parent: string | null;
  joint?: { name: string; axis: XYZ; range: [number, number] };
  geoms: (Transform & { mesh: string })[];
};
function place(o: T.Object3D, { pos, quat: [w, x, y, z] }: Transform) {
  o.position.set(...pos);
  o.quaternion.set(x, y, z, w);
}
import { stand } from "../lessons/microduck/motion";
async function load() {
  const dir = "/models/microduck/";
  const [glb, k] = await Promise.all([
    new GLTFLoader().loadAsync("/models/microduck/microduck.glb"),
    fetch(dir + "kinematics.json").then(
      (r) => r.json() as Promise<{ bodies: Body[] }>,
    ),
  ]);
  const shapes = new Map<string, T.BufferGeometry>();
  glb.scene.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    const g = o.geometry;
    g.deleteAttribute("normal");
    shapes.set(
      o.userData.meshFile || o.name,
      toCreasedNormals(g.scale(1000, 1000, 1000), Math.PI / 5).scale(
        0.001,
        0.001,
        0.001,
      ),
    );
  });
  return { shapes, bodies: k.bodies };
}
let data: ReturnType<typeof load> | undefined;
export async function mount(
  canvas: HTMLCanvasElement,
  state: { color: string; pose: number },
  lesson?: {
    selected: string;
    sample: (now: number) => Record<string, number>;
    pick: (name: string) => void;
  },
) {
  const { shapes, bodies } = await (data ??= load().catch((e) => {
    data = undefined;
    throw e;
  }));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.01, 5),
    root = new T.Group();
  scene.add(root);
  root.rotation.x = -Math.PI / 2;
  const groups = new Map(bodies.map((b) => [b.name, new T.Group()]));
  const materials = new Map<string, T.MeshStandardMaterial>();
  const joints: ((pose: Record<string, number>, blend: number) => void)[] = [];
  const soles: T.Mesh[] = [];
  for (const b of bodies) {
    const group = groups.get(b.name)!;
    place(group, b);
    (b.parent ? groups.get(b.parent)! : root).add(group);
    if (b.joint) {
      const { name, axis, range } = b.joint,
        base = group.quaternion.clone(),
        rot = new T.Quaternion(),
        dir = new T.Vector3(...axis).normalize();
      group.userData.joint = name;
      joints.push((pose, blend) =>
        group.quaternion.slerp(
          rot
            .setFromAxisAngle(dir, T.MathUtils.clamp(pose[name], ...range))
            .premultiply(base),
          blend,
        ),
      );
    }
    const seen = new Set<string>();
    for (const g of b.geoms) {
      const key = JSON.stringify(g);
      if (!g.mesh || seen.has(key)) continue;
      seen.add(key);
      const geometry = shapes.get(g.mesh);
      if (!geometry) throw Error(g.mesh);
      if (!materials.has(g.mesh))
        materials.set(g.mesh, new T.MeshStandardMaterial());
      const mesh = new T.Mesh(geometry, materials.get(g.mesh));
      place(mesh, g);
      group.add(mesh);
      if (g.mesh.startsWith("sole_")) soles.push(mesh);
    }
  }
  joints.forEach((f) => f(stand, 1));
  const box = new T.Box3().setFromObject(root),
    center = box.getCenter(new T.Vector3());
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  scene.add(new T.HemisphereLight(0xffffff, 0xffefd8, 1.55));
  for (const [x, y, z, i] of [
    [2, 4, 3, 2.1],
    [-3, 2, -3, 2.4],
  ]) {
    const light = new T.DirectionalLight(0xfff8ef, i);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
  resize.observe(canvas);
  const events = new AbortController(),
    opt = { signal: events.signal };
  let angle = 0.64,
    orbit = angle,
    x = 0,
    y = 0,
    last = 0,
    previous = NaN,
    start = 0,
    color = "",
    drag = 0;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      drag = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    },
    opt,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (canvas.hasPointerCapture(e.pointerId)) {
        orbit += (e.clientX - drag) * 0.012;
        drag = e.clientX;
        return;
      }
      const r = canvas.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
    },
    opt,
  );
  canvas.addEventListener(
    "pointerleave",
    () => {
      x = y = 0;
    },
    opt,
  );
  canvas.addEventListener(
    "keydown",
    (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        orbit += e.key === "ArrowLeft" ? -0.3 : 0.3;
      }
    },
    opt,
  );
  const marker = lesson ? document.createElement("span") : null;
  const pivot = new T.Vector3();
  if (lesson && marker) {
    marker.className = "joint-marker";
    canvas.after(marker);
    let downX = 0,
      downY = 0;
    canvas.addEventListener(
      "pointerdown",
      (e) => {
        downX = e.clientX;
        downY = e.clientY;
      },
      opt,
    );
    canvas.addEventListener(
      "pointerup",
      (e) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
        const rect = canvas.getBoundingClientRect(),
          ray = new T.Raycaster();
        ray.setFromCamera(
          new T.Vector2(
            (2 * (e.clientX - rect.left)) / rect.width - 1,
            1 - (2 * (e.clientY - rect.top)) / rect.height,
          ),
          camera,
        );
        const hit = ray.intersectObject(root)[0];
        if (hit?.object.parent?.userData.joint)
          lesson.pick(hit.object.parent.userData.joint);
      },
      opt,
    );
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const floor = new T.Box3();
  renderer.setAnimationLoop((now) => {
    if (now - last < 1000 / 45) return;
    const blend = 1 - Math.exp(-0.012 * (now - last));
    last = now;
    if (color !== state.color) {
      color = state.color;
      const palette = meshMaterialsFor(
        color === "#6c6a68"
          ? VARIANTS.charcoal
          : color === "#bfa9cf"
            ? VARIANTS.purple
            : color === "#a9dbe8"
              ? VARIANTS.blue
              : VARIANTS.classic,
      );
      materials.forEach((m, n) => {
        const s = palette[n] ?? VARIANTS.classic.mechGray;
        m.color.fromArray(s.color);
        m.roughness = s.roughness;
        m.metalness = s.metalness;
      });
    }
    if (lesson && marker) {
      const pose = lesson.sample(now);
      joints.forEach((f) => f(pose, 1));
    } else {
      const mode = state.pose;
      if (mode !== previous) {
        previous = mode;
        start = now;
        if (mode < 0) {
          orbit = 0.64;
          x = y = 0;
        }
      }
      const t = (now - start) * 0.003,
        w = mode === 0 && !reduced.matches ? Math.sin(t) : 0,
        cycle = (1 - Math.cos(t)) / 2,
        sit = mode === 1 ? cycle : 0,
        kick = mode === 3 ? cycle ** 3 : 0,
        peck = mode === 4 ? cycle ** 2 : 0;
      const p = { ...stand };
      p.head_yaw =
        x * Math.cos(angle) * 1.4 + (mode === 2 ? Math.sin(t) * 0.95 : 0);
      p.head_roll = 0.12 * w - 0.22 * x;
      p.neck_pitch += 0.15 * y - 0.7 * peck;
      p.head_pitch += 0.45 * y + 0.55 * peck;
      for (const side of ["left", "right"]) {
        const sign = side === "left" ? 1 : -1,
          step = Math.max(0, w * sign),
          lift = side === "left" ? kick : 0;
        const bend = 0.48 * sit + 0.11 * step + 0.18 * peck;
        p[side + "_hip_yaw"] += sign * 0.07 * w;
        p[side + "_hip_roll"] += 0.08 * w;
        p[side + "_hip_pitch"] += sign * (bend - 0.8 * lift);
        p[side + "_knee"] += sign * 2 * bend;
        p[side + "_ankle"] += sign * (bend + 0.25 * lift);
      }
      joints.forEach((f) => f(p, blend));
    }
    root.position.y = 0;
    root.updateMatrixWorld();
    floor.makeEmpty();
    soles.forEach((m) => floor.expandByObject(m));
    root.position.y = box.min.y - floor.min.y;
    angle += (orbit - angle) * blend;
    const distance =
      ((box.max.y - box.min.y) * 2.17) / Math.min(1, camera.aspect * 1.18);
    camera.position
      .set(
        Math.cos(angle) * distance,
        distance * 0.16,
        Math.sin(angle) * distance,
      )
      .add(center);
    camera.lookAt(center);
    renderer.render(scene, camera);
    if (lesson && marker) {
      for (const group of groups.values())
        if (group.userData.joint === lesson.selected) {
          group.getWorldPosition(pivot).project(camera);
          marker.style.left =
            canvas.offsetLeft + ((1 + pivot.x) * canvas.clientWidth) / 2 + "px";
          marker.style.top =
            canvas.offsetTop + ((1 - pivot.y) * canvas.clientHeight) / 2 + "px";
        }
    }
  });
  return () => {
    events.abort();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    materials.forEach((m) => m.dispose());
    marker?.remove();
    renderer.dispose();
  };
}
