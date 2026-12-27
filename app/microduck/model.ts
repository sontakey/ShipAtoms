import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function mount(
  canvas: HTMLCanvasElement,
  kind: number,
  state: { color: string; pose: number },
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
  camera.position.set(0, 4, 14);
  camera.lookAt(0, 2, 0);
  const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
    const o = new T.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  };
  const root = group(scene),
    body = group(root, 0, 1.95),
    head = group(body, 0, 0.72, 0.07);
  const mat = (color: string, metalness = 0.06) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.4 });
  const shell = mat(["#f7e6cb", "#eef3f5", "#fcfaf5", "#ffb423"][kind]),
    trim = mat(kind === 1 ? "#63d2bc" : "#ff7819"),
    ink = mat("#20242a"),
    steel = mat("#818995", 0.65),
    glass = mat("#101825", 0.25),
    white = mat("#fafafa"),
    led = new T.MeshBasicMaterial({ color: 0x66ffbf });
  function mesh(
    p: T.Object3D,
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const o = new T.Mesh(g, m);
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function box(
    p: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0.06,
  ) {
    return mesh(p, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  }
  function disc(
    p: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
    side = false,
  ) {
    const o = mesh(p, new T.CylinderGeometry(r, r, d, 32), m, x, y, z);
    if (side) o.rotation.z = Math.PI / 2;
    else o.rotation.x = Math.PI / 2;
    return o;
  }
  scene.add(new T.HemisphereLight(0xfffaff, 0xbfc5d4, 1.85));
  for (const [x, y, z, i] of [
    [-4, 7, 4, 2.1],
    [4, 3, -3, 2.4],
    [3, 1, 4, 0.46],
  ]) {
    const l = new T.DirectionalLight(0xfff7ec, i);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const reach = kind === 2,
    mini = kind === 1;
  box(body, ink, 0, 0, 0, 1.49, 1, 1.11, 0.3);
  box(body, shell, 0, 0.06, 0.06, 1.57, 0.94, 1.17, 0.29);
  box(body, ink, 0, -0.07, -0.6, 1.1, 0.82, 0.48, 0.12);
  box(body, ink, 0, 0.07, 0.64, 0.63, 0.19, 0.07);
  for (const s of [-1, 0, 1])
    box(body, led, s * 0.15, 0.07, 0.682, 0.085, 0.045, 0.02);
  box(body, steel, 0, 0.64, 0, 0.52, 0.58, 0.53);
  box(head, shell, 0, 0.58, 0, mini ? 2.39 : 2.12, 1.33, 1.46, 0.35);
  box(head, ink, 0, 0.55, 0.61, 1.94, 1.09, 0.39, 0.26);
  box(head, glass, 0, 0.57, 0.73, 1.82, 0.94, 0.19, 0.21);
  for (const s of [-1, 1]) {
    const x = s * (mini ? 0.65 : 0.49);
    disc(head, steel, x, 0.62, 0.83, 0.31, 0.07);
    disc(head, ink, x, 0.62, 0.88, 0.275, 0.09);
    disc(head, mini ? led : mat("#344764"), x, 0.62, 0.935, 0.196, 0.04);
    disc(head, glass, x, 0.62, 0.96, 0.15, 0.035);
    disc(head, white, x - 0.055, 0.702, 0.984, 0.057, 0.012);
    disc(head, white, x + 0.07, 0.58, 0.984, 0.023, 0.012);
    disc(head, ink, s * 1.04, 0.56, 0, 0.34, 0.12, true);
    disc(head, trim, s * 1.112, 0.56, 0, 0.263, 0.05, true);
    disc(head, shell, s * 1.148, 0.56, 0, 0.18, 0.04, true);
    if (reach || mini) {
      let a = group(head, s * 0.78, 1, 0);
      a.rotation.z = -s * 0.3;
      box(a, ink, 0, 0.42, 0, 0.055, 0.85, 0.055);
      box(a, reach ? white : trim, 0, 0.85, 0, 0.15, 0.29, 0.15);
    }
    for (let i = 0; i < 4; i++)
      box(head, ink, s * 1.055, 0.44 + i * 0.085, -0.43, 0.022, 0.035, 0.15);
  }
  const jaw = group(head, 0, 0.045, 0.76);
  if (!mini && !reach) {
    box(head, trim, 0, 0.185, 1, 0.92, 0.22, 0.82, 0.11);
    box(jaw, trim, 0, -0.015, 0.24, 0.81, 0.14, 0.72, 0.07);
    for (const s of [-1, 1])
      disc(head, ink, s * 0.22, 0.22, 1.405, 0.035, 0.016);
    const rec = disc(
      head,
      new T.MeshBasicMaterial({ color: 0xff283e }),
      0,
      0.877,
      0.84,
      0.051,
      0.03,
    );
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: halo(),
        transparent: true,
        depthWrite: false,
      }),
    );
    glow.scale.setScalar(0.37);
    rec.add(glow);
    const grid = new T.InstancedMesh(
      new T.BoxGeometry(0.018, 0.018, 0.014),
      steel,
      64,
    );
    head.add(grid);
    for (let i = 0; i < 64; i++)
      grid.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(
          ((i % 8) - 3.5) * 0.029,
          0.49 + Math.floor(i / 8) * 0.029,
          0.832,
        ),
      );
  }
  const legs = [-1, 1].map((s) => {
    const hip = group(body, s * 0.54, -0.31, 0),
      knee = group(hip, 0, -0.68, 0),
      foot = group(knee, 0, -0.68, 0),
      wheels = group(foot);
    for (const joint of [hip, knee, foot]) {
      if (joint !== foot) {
        box(joint, ink, 0, -0.34, 0, 0.42, 0.69, 0.45, 0.1);
        box(joint, shell, s * 0.07, -0.34, 0, 0.48, 0.51, 0.51, 0.11);
      }
      disc(joint, ink, 0, 0, 0, 0.276, 0.59, true);
      disc(joint, trim, s * 0.3, 0, 0, 0.216, 0.045, true);
      disc(joint, steel, s * 0.33, 0, 0, 0.139, 0.04, true);
      disc(joint, ink, s * 0.355, 0, 0, 0.057, 0.018, true);
    }
    box(foot, trim, 0, -0.15, 0.17, 0.87, 0.245, 1.24, 0.12);
    box(foot, ink, 0, -0.275, 0.17, 0.85, 0.085, 1.21, 0.04);
    for (const z of [-0.21, 0.56])
      for (const x of [-0.32, 0.32]) {
        disc(wheels, ink, x, -0.41, z, 0.192, 0.19, true);
        disc(wheels, trim, x * 1.32, -0.41, z, 0.115, 0.032, true);
      }
    return { hip, knee, foot, wheels, s };
  });
  if (reach) {
    legs.forEach((l) => (l.hip.visible = false));
    body.position.y = 1.3;
    mesh(body, new T.CylinderGeometry(0.65, 1.04, 1.3, 48), shell, 0, -0.61, 0);
    mesh(body, new T.CylinderGeometry(1.05, 1.05, 0.12, 48), ink, 0, -1.2, 0);
  }
  if (kind === 3) {
    box(body, ink, 0, 0.05, 0.69, 1, 0.56, 0.09);
    for (let i = -3; i <= 3; i++)
      box(body, steel, i * 0.115, 0.05, 0.745, 0.05, 0.34, 0.025);
    head.scale.set(0.92, 0.92, 0.95);
  }
  let yaw = -0.48,
    target = yaw,
    x = 0,
    y = 0,
    start = 0,
    drag = false,
    frame = 0,
    last = 0;
  canvas.onpointerdown = (e) => {
    start = e.clientX;
    drag = true;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    const b = canvas.getBoundingClientRect();
    x = (e.clientX - b.left) / b.width - 0.5;
    y = (e.clientY - b.top) / b.height - 0.5;
    if (drag) {
      target += (e.clientX - start) * 0.014;
      start = e.clientX;
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    drag = false;
  };
  canvas.onclick = (e) => {
    if (e.pointerType === "touch") {
      x = e.offsetX / canvas.clientWidth - 0.5;
      y = e.offsetY / canvas.clientHeight - 0.5;
    }
  };
  canvas.onpointerleave = () => {
    if (!drag) x = y = 0;
  };
  canvas.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      target += e.key === "ArrowLeft" ? -0.4 : 0.4;
    }
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const v = Math.max(mini ? 2.95 : 2.54, (1.94 * h) / w);
    camera.top = v;
    camera.bottom = -v;
    camera.right = (v * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
  });
  resize.observe(canvas);
  const paint = new T.Color(),
    accent = new T.Color();
  let previous = "";
  function draw(ms: number) {
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.08, (ms - last) / 1000);
    last = ms;
    const t = reduced.matches ? 0 : ms * 0.002,
      a = reduced.matches ? 1 : 1 - Math.exp(-dt * 9),
      p = state.pose;
    if (reduced.matches) {
      const key = [
        state.color,
        p,
        target,
        x,
        y,
        canvas.width,
        canvas.height,
      ].join();
      if (key === previous) return;
      previous = key;
    } else previous = "";
    if (!kind) {
      paint.set(state.color);
      accent.set(
        ["#6c6a68", "#bfa9cf"].includes(state.color) ? "#ffc326" : "#ff7819",
      );
      const mix = reduced.matches ? 1 : 1 - Math.exp(-dt * 21);
      shell.color.lerp(paint, mix);
      trim.color.lerp(accent, mix);
    }
    const wave = reduced.matches ? 1 : (1 + Math.cos(t * 1.6)) / 2,
      skate = p === 4,
      bend = 0.24 + (p === 1 ? 0.95 * wave : skate ? 0.31 : 0);
    yaw += (target + x * 0.38 - yaw) * a;
    root.rotation.y = yaw;
    head.rotation.y += (x * 0.94 - head.rotation.y) * a;
    head.rotation.x += (y * 0.65 + (p === 2 ? 0.35 : 0) - head.rotation.x) * a;
    jaw.rotation.x = p === 2 ? 0.65 * wave : 0.04;
    body.rotation.z = Math.sin(t) * (skate ? 0.14 : 0.037);
    body.position.x = skate ? 0.22 * Math.sin(t) : 0;
    body.position.y = reach
      ? 1.3
      : 0.63 + 1.36 * Math.cos(bend) + (skate ? 0.28 : 0);
    const fall = p === 5 ? wave * 1.47 : 0;
    body.rotation.x = -fall;
    body.position.y -= 0.95 * (1 - Math.cos(fall));
    for (const { hip, knee, foot, wheels, s } of legs) {
      const kick = p === 3 && s === 1 ? wave * 1.37 : 0,
        stride = skate
          ? s * 0.4 * Math.sin(t * 2)
          : p === 0 && !reach
            ? s * 0.105 * Math.sin(t)
            : 0;
      hip.rotation.x = -bend - kick + stride;
      knee.rotation.x = 2 * bend;
      foot.rotation.x = -bend - stride;
      wheels.visible = skate;
      hip.rotation.z = s * 0.052;
    }
    renderer.render(scene, camera);
    if (!canvas.style.opacity) canvas.style.opacity = "1";
  }
  draw(performance.now());
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
      if (o instanceof T.Sprite) {
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    renderer.dispose();
  };
}
function halo() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!,
    g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#ff3729");
  g.addColorStop(1, "#ff372900");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new T.CanvasTexture(c);
}
