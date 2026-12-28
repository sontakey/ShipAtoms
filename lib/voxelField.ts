import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Block } from "@/components/VoxelField";

export function mount(canvas: HTMLCanvasElement, blocks: Block[]) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 100);
  camera.position.set(10, 10, 10);
  camera.lookAt(0, 0, 0);
  const sun = new T.DirectionalLight(0xffefdb, 2.05);
  sun.position.set(-3, 9, 5);
  const rim = new T.DirectionalLight(0xcaffef, 1.55);
  rim.position.set(1, 4, -6);
  scene.add(rim);
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xa8d4b9, 1.65));
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.17),
    mat = new T.MeshStandardMaterial({ roughness: 0.78, metalness: 0.025 });
  const mesh = new T.InstancedMesh(geo, mat, 1024);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const transform = new T.Object3D(),
    color = new T.Color();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    from = blocks,
    start = 0,
    time = 0,
    last = 0,
    frames = 0;
  const host = canvas.parentElement!;
  canvas.dataset.renderer = "WebGL2";
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (document.hidden) return;
    const dark = document.documentElement.dataset.theme === "dark";
    const still = motion.matches || host.dataset.paused === "true";
    if (!still) time += Math.min(now - last, 40);
    last = now;
    const t = still ? 1 : Math.min(1, Math.max(0, (now - start) / 480)),
      ease = 1 - (1 - t) ** 3;
    mesh.count = blocks.length;
    const aspect =
      (canvas.clientHeight / Math.max(1, canvas.clientWidth)) * 1.5;
    camera.top = 4 * aspect;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    blocks.forEach(([x, y, z, s, tint, a = 0, b = 0], i) => {
      // A changed anchor can belong to another island or a resized plot.
      // Grow in place instead of flying through unrelated labels or edges.
      const previous = from[i];
      const old =
        previous && previous[5] === a && previous[6] === b
          ? previous
          : undefined;
      const blend = (p: number, j: number) =>
        old && t < 1 ? p + ((old[j] as number) - p) * (1 - ease) : p;
      const center = ((a + b) / 2) * (aspect - 1);
      const lift = still ? 0 : 0.06 * Math.sin(time * 0.00165 + a + b);
      transform.position.set(
        blend(x, 0) + center,
        blend(y, 1) + lift,
        blend(z, 2) + center,
      );
      transform.scale.setScalar(old ? blend(s, 3) : s * ease);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(
        i,
        color
          .set(tint)
          .multiplyScalar((dark ? 0.73 : 1) * (y < -0.25 ? 0.72 : 1)),
      );
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.style.opacity = "1";
    Object.assign(canvas, { renderedFrames: ++frames });
    if (!still) request();
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    request();
  });
  resize.observe(canvas);
  const theme = new MutationObserver(request);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  theme.observe(host, { attributes: true, attributeFilter: ["data-paused"] });
  motion.addEventListener("change", request);
  return {
    update(next: Block[]) {
      from = blocks;
      blocks = next;
      start = performance.now();
      request();
    },
    dispose() {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", request);
      resize.disconnect();
      theme.disconnect();
      mesh.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
