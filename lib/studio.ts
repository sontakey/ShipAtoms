import * as T from "three";
import { hardware } from "./hardware";
export function studio(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new T.WebGLRenderer({
    context,
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50),
    pivot = new T.Group();
  camera.position.z = 14;
  const key = new T.DirectionalLight(0xfff7ed, 2.05),
    rim = new T.DirectionalLight(0xe1f4ff, 2.6);
  key.position.set(-4, 7, 5);
  rim.position.set(4, 3, -4);
  scene.add(pivot, key, rim, new T.HemisphereLight(0xffffff, 0xc1d0e1, 1.92));
  let unit: ReturnType<typeof hardware> | undefined,
    index = 0,
    mode = 0,
    x = 0,
    y = 0,
    yaw = 0,
    pitch = 0,
    last = 0,
    frame = 0,
    active = false,
    time = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function free() {
    pivot.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    pivot.clear();
  }
  function refresh() {
    if (active && !frame) frame = requestAnimationFrame(render);
  }
  reduced.addEventListener("change", refresh);
  function size() {
    refresh();
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const [width, height] = [
      [4.35, 4.68],
      [6.32, 4.05],
      [6.17, 4.33],
      [4.6, 7.38],
      [5, 4.92],
      [4.61, 4.98],
      [4, 6.18],
      [5.41, 4.98],
      [6.19, 4.27],
      [6.94, 5.83],
    ][index];
    camera.top = Math.max(height, (width * h) / w) / 2;
    camera.right = (camera.top * w) / h;
    camera.bottom = -camera.top;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  function render(now: number) {
    frame = 0;
    if (!unit || !active) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!reduced.matches) time += dt;
    const k = reduced.matches ? 1 : 1 - Math.exp(-dt * 10);
    pivot.rotation.y += (yaw + x * 0.22 - pivot.rotation.y) * k;
    pivot.rotation.x += (pitch + y * 0.18 - pivot.rotation.x) * k;
    unit.update(time, Math.round(mode), x, y, reduced.matches ? 0 : dt);
    renderer.render(scene, camera);
    if (canvas.dataset.rendered !== String(index))
      canvas.dataset.rendered = String(index);
    if (!reduced.matches) refresh();
  }
  function reset() {
    refresh();
    x = y = 0;
    yaw = index === 9 ? -0.52 : -0.29;
    pitch = index === 9 ? 0.59 : 0.23;
    pivot.rotation.set(pitch, yaw, index === 0 ? 0 : 0.035, "YXZ");
  }
  return {
    reset,
    select(n: number) {
      if (unit && index === n) return;
      free();
      index = n;
      unit = hardware(n);
      pivot.add(unit.root);
      reset();
      size();
    },
    mode(m: number) {
      mode = m;
      refresh();
    },
    move(u: number, v: number) {
      x = reduced.matches ? 0 : u;
      y = reduced.matches ? 0 : v;
    },
    drag(u: number, v: number) {
      refresh();
      yaw += u * 0.014;
      pitch += v * 0.014;
    },
    run(on: boolean) {
      active = on;
      cancelAnimationFrame(frame);
      if (on) frame = requestAnimationFrame(render);
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", refresh);
      resize.disconnect();
      free();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
