import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function mount(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-11, 11, 7.14, -7.14, 0.1, 100);
  camera.position.set(9, 10, 30);
  camera.lookAt(0, 0, 0);
  const key = new T.DirectionalLight(0xfff6e5, 2.1);
  key.position.set(-6, 10, 5);
  scene.add(key, new T.HemisphereLight(0xfaffff, 0x689187, 1.9));
  const world = new T.Group(),
    robot = new T.Group();
  scene.add(world);
  world.add(robot);
  const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.105);
  const clay = new T.MeshStandardMaterial({ roughness: 0.8 });
  const digits = new T.InstancedMesh(cube, clay, 110);
  world.add(digits);
  const four = ["10010", "10010", "10010", "11111", "00010", "00010", "00010"];
  const zero = ["01110", "10001", "10001", "10001", "10001", "10001", "01110"];
  const block = new T.Object3D();
  const shades: number[] = [];
  [four, zero, four].forEach((rows, i) =>
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "0" || (i === 2 && y === 0 && x === 3)) return;
        block.position.set(x - 8 + i * 6, 3.5 - y, 0);
        block.scale.set(0.976, 0.976, 1.85);
        block.updateMatrix();
        digits.setMatrixAt(shades.length, block.matrix);
        shades.push((x * 7 + y * 3 + i) % 5);
      }),
    ),
  );
  digits.count = shades.length;
  const mint = new T.MeshStandardMaterial(),
    face = new T.MeshStandardMaterial({ color: 0x062c24 }),
    peach = new T.MeshStandardMaterial({ color: 0xff945d });
  const led = new T.MeshBasicMaterial({ color: 0x85ffd3 });
  function box(
    parent: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    const mesh = new T.Mesh(cube, m);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const piece = box(world, peach, 7, 4.6, 0, 1, 1, 1.85);
  box(robot, mint, 0, 0, 0, 3, 2.25, 2);
  box(robot, face, 0, 0, 1, 2.63, 1.66, 0.36);
  box(robot, mint, 0, -1.85, 0, 1.85, 1.35, 1.5);
  box(robot, face, 0, -1.77, 0.76, 0.95, 0.44, 0.1);
  box(robot, led, 0, -1.77, 0.84, 0.52, 0.12, 0.1);
  box(robot, face, 0, 1.48, 0, 0.13, 0.82, 0.13);
  box(robot, peach, 0, 1.96, 0, 0.47);
  const eyes: T.Mesh[] = [];
  for (const sign of [-1, 1]) {
    eyes.push(box(robot, led, sign * 0.56, 0.08, 1.2, 0.29, 0.62, 0.12));
    box(robot, peach, sign * 1.57, 0, 0, 0.4, 1, 0.93);
    box(robot, face, sign * 0.57, -2.7, 0, 0.7, 0.45, 1);
    box(robot, mint, sign * 1.39, -1.65, 0.1, 0.65, 1.1, 0.86).rotation.z =
      sign * 0.42;
  }
  const ring = new T.TorusGeometry(9.9, 0.043, 8, 144);
  const glass = new T.MeshBasicMaterial({ transparent: true, opacity: 0.49 });
  const orbits = [-1, 1].map((sign) => {
    const track = new T.Mesh(ring, glass);
    track.rotation.set(0.87, sign * 0.38, 0.1);
    track.scale.y = 0.52;
    world.add(track);
    const bead = new T.Mesh(cube, sign === 1 ? peach : mint);
    world.add(bead);
    return { track, bead, sign };
  });
  // Soft contact shadows on a transparent ground plane.
  const plane = new T.PlaneGeometry();
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 p; void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 p;void main(){gl_FragColor=vec4(.01,.18,.11,.32*exp(-19.*dot(p,p)));}",
  });
  for (const x of [-6, 0, 6]) {
    const mesh = new T.Mesh(plane, shadow);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(10, 6, 1);
    mesh.position.set(x, -2.99, 0);
    world.add(mesh);
  }
  function theme() {
    const dark = document.documentElement.dataset.theme === "dark";
    const colors = (
      dark
        ? [0x35db83, 0x66ff96, 0x2ac375, 0x96ffb0, 0x56eb96]
        : [0x62c39a, 0x91d9b0, 0x51ae89, 0xa5e2bf, 0x76cca1]
    ).map((c) => new T.Color(c));
    shades.forEach((s, i) => digits.setColorAt(i, colors[s]));
    digits.instanceColor!.needsUpdate = true;
    mint.color.set(dark ? 0xb3ffce : 0xeafff6);
    glass.color.set(dark ? 0x78ffb1 : 0x50ac90);
  }
  const observer = new MutationObserver(theme);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  theme();
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });
  resize.observe(canvas);
  let id = 0;
  function draw(ms: number) {
    const t = ms * 0.001;
    world.rotation.y = 0.055 * Math.sin(t * 0.58);
    robot.position.set(3.6, -2 + 0.24 * Math.sin(t * 2), 4);
    robot.rotation.set(-0.18, -0.22 + 0.16 * Math.sin(t), 0.13);
    for (const eye of eyes) eye.scale.y = t % 4.6 < 0.12 ? 0.09 : 0.62;
    piece.position.y = 4.2 + 0.68 * Math.sin(t * 1.4);
    piece.rotation.y = 0.2 + 0.2 * Math.sin(t * 1.4);
    for (const { track, bead, sign } of orbits) {
      const a = sign * t * 0.35 + sign * 1.4;
      bead.position
        .set(9.9 * Math.cos(a), 5.148 * Math.sin(a), 0)
        .applyQuaternion(track.quaternion);
      bead.scale.setScalar(0.46);
      bead.rotation.set(t, t * 0.6, 0);
    }
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    id = requestAnimationFrame(draw);
  }
  function play(active: boolean) {
    cancelAnimationFrame(id);
    if (active) id = requestAnimationFrame(draw);
    else delete canvas.dataset.ready;
  }
  return {
    play,
    dispose() {
      play(false);
      resize.disconnect();
      observer.disconnect();
      digits.dispose();
      for (const resource of [
        cube,
        clay,
        mint,
        face,
        peach,
        led,
        ring,
        glass,
        plane,
        shadow,
        renderer,
      ])
        resource.dispose();
    },
  };
}
