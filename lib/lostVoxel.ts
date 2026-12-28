import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export function mount(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-13, 13, 8.44, -8.44, 0.1, 100);
  camera.position.set(10, 12, 35);
  camera.lookAt(0, 0, 0);
  const key = new T.DirectionalLight(0xfff2df, 2.05);
  key.position.set(-6, 10, 5);
  scene.add(key, new T.HemisphereLight(0xffffff, 0x84a69b, 1.92));
  const world = new T.Group(),
    robot = new T.Group();
  world.position.set(-0.88, 0.04, 0);
  scene.add(world);
  world.add(robot);
  const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.11);
  const clay = new T.MeshStandardMaterial({ roughness: 0.86 });
  const tiles = new T.InstancedMesh(cube, clay, 240);
  world.add(tiles);
  const block = new T.Object3D(),
    shades: number[] = [];
  function tile(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
  ) {
    block.position.set(x, y, z);
    block.scale.set(w, h, d);
    block.updateMatrix();
    tiles.setMatrixAt(shades.length, block.matrix);
    shades.push(color);
  }
  const four = ["10010", "10010", "10010", "11111", "00010", "00010", "00010"];
  const zero = ["01110", "10001", "10001", "10001", "10001", "10001", "01110"];
  [four, zero, four].forEach((rows, i) =>
    rows.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "0" || (i === 2 && y === 0 && x === 3)) return;
        tile(
          x - 8 + i * 6,
          3.5 - y,
          0,
          0.988,
          0.988,
          1.55,
          (x * 7 + y * 3 + i) % 5,
        );
      }),
    ),
  );
  // Stepped porcelain island, charging dock and inset copper contacts.
  tile(0, -4.23, 0, 16, 0.62, 6, 2);
  tile(0, -3.79, 0, 18.6, 0.42, 7.5, 0);
  tile(0, -3.3, 0, 19, 0.59, 7.9, 5);
  for (let i = -4; i <= 4; i++) tile(i * 2, -3.66, 3.76, 1.94, 0.18, 0.09, 3);
  tile(7, -2.84, 2.7, 2, 0.32, 1.95, 2);
  tile(7, -2.62, 2.7, 1.7, 0.14, 1.78, 6);
  for (const x of [6.56, 7, 7.44]) tile(x, -2.78, 3.69, 0.22, 0.12, 0.08, 7);
  for (const [x, z, s] of [
    [-8.4, 2.55, 1],
    [-7.1, 3, 0.62],
    [8.5, -2, 0.72],
    [-9, -2, 0.8],
  ]) {
    tile(x, -3 + 0.5 * s, z, 0.36 * s, s, 0.36 * s, 8);
    for (let j = 0; j < 3; j++) {
      const w = (1.48 - j * 0.36) * s;
      tile(x, -3 + (1.18 + j * 0.54) * s, z, w, 0.68 * s, w, [2, 0, 3][j]);
    }
  }
  for (const [x, z] of [
    [-5.6, 2.8],
    [-4.7, 3.1],
    [-1, 2.6],
    [4.6, 2.9],
    [-8.7, 1.4],
  ]) {
    tile(x, -2.82, z, 0.13, 0.36, 0.13, 2);
    tile(x, -2.54, z, 0.32, 0.32, 0.32, 7);
  }
  for (let i = 0; i < 4; i++)
    tile(-2.6, -3.17 - i * 0.32, 4.15 + i * 0.47, 2.95, 0.34, 0.6, 5);
  tiles.count = shades.length;
  const mint = new T.MeshStandardMaterial(),
    face = new T.MeshStandardMaterial({ color: 0x103731 }),
    peach = new T.MeshStandardMaterial({ color: 0xff9f72 });
  const led = new T.MeshBasicMaterial({ color: 0x94ffcc });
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
  const piece = box(world, peach, 7, 0, 0, 0.99, 0.99, 1.55);
  const head = new T.Group();
  robot.add(head);
  head.position.y = 1.22;
  box(head, mint, 0, 0, 0, 2.55, 1.98, 1.83);
  box(head, face, 0, 0, 0.88, 2.21, 1.44, 0.32);
  box(head, face, 0, 1.2, 0, 0.11, 0.52, 0.11);
  box(head, peach, 0, 1.56, 0, 0.38);
  box(robot, mint, 0, -0.38, 0, 1.57, 1.23, 1.36);
  box(robot, face, 0, -0.38, 0.68, 0.85, 0.38, 0.1);
  box(robot, led, 0, -0.38, 0.74, 0.48, 0.1, 0.1);
  const eyes: T.Mesh[] = [],
    jaws: T.Mesh[] = [];
  const claw = new T.Group();
  world.add(claw);
  for (const s of [-1, 1]) {
    eyes.push(box(head, led, s * 0.47, 0.06, 1.06, 0.23, 0.46, 0.1));
    box(head, peach, s * 1.29, 0, 0, 0.36, 0.83, 0.87);
    box(robot, face, s * 0.42, -1.14, 0, 0.57, 0.36, 0.94);
    jaws.push(box(claw, mint, 0.18, 0, s * 0.91, 0.95, 0.42, 0.27));
  }
  box(claw, face, 0.72, 0, 0, 0.38, 0.44, 2.38);
  const arm = box(world, face, 0, 0, 0, 1, 0.31, 0.42);
  box(robot, mint, 1.04, -0.34, 0, 0.5, 1, 0.74).rotation.z = 0.23;
  const signal = new T.MeshStandardMaterial({
    color: 0xff9969,
    emissive: 0xffbe87,
  });
  piece.material = signal;
  // Elliptical glass tubes with a milky core, polished rims and fine etched grain.
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { night: { value: 0 } },
    vertexShader: `varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 n; uniform float night;
 void main(){
 vec3 N=normalize(n);
 float rim=pow(1.-abs(N.z),1.45);
 float stripe=pow(max(0.,dot(N,normalize(vec3(-.32,.76,.57)))),10.);
 float frost=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5;
 float shine=smoothstep(.64,.86,rim)+stripe;
 vec3 tint=mix(vec3(.48,.72,.65),vec3(.17,.85,.62),night);
 vec3 c=mix(tint,vec3(1.),min(1.,shine+.25*N.y+.18))+frost*.08;
 gl_FragColor=vec4(c, .36+.47*rim+.32*stripe+.075*frost);
 }`,
  });
  const sphere = new T.SphereGeometry(1, 24, 16);
  const tracks = [-1, 1].map((sign) => {
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 80 }, (_, i) => {
        const a = (i * Math.PI) / 40;
        return new T.Vector3(
          10.95 * Math.cos(a),
          0.36 + sign * 3.5 * Math.cos(a) - 2.25 * Math.sin(a),
          -3.1 + 6.3 * Math.sin(a),
        );
      }),
      true,
    );
    const tube = new T.TubeGeometry(path, 160, 0.35, 20, true);
    const ring = new T.Mesh(tube, glass);
    world.add(ring);
    const bead = new T.Mesh(sphere, sign > 0 ? peach : mint);
    bead.scale.setScalar(0.38);
    world.add(bead);
    return { path, tube, bead, sign };
  });
  const plane = new T.PlaneGeometry();
  const shadow = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader:
      "varying vec2 p; void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 p;void main(){gl_FragColor=vec4(.01,.16,.11,.42*exp(-19.*dot(p,p)));}",
  });
  function shade(x: number, y: number, z: number, w: number, d: number) {
    const mesh = new T.Mesh(plane, shadow);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(w, d, 1);
    mesh.position.set(x, y, z);
    world.add(mesh);
  }
  shade(0, -5.44, 0, 24, 10);
  for (const x of [-5, 0, 6]) shade(x, -2.99, 0, 11, 4);
  for (const x of [-8.3, -7, 7]) shade(x, -2.99, 2.7, 4, 3);
  function theme() {
    const dark = document.documentElement.dataset.theme === "dark";
    const palette = (
      dark
        ? [
            0x49df90, 0x78fa9a, 0x22b575, 0x98ffb5, 0x5ee998, 0x17503e,
            0x031f18, 0xff9966, 0x418572,
          ]
        : [
            0x83c7a1, 0xb3e1bf, 0x539e81, 0xc4e9c8, 0x98d5b1, 0xe2f0df,
            0x376f5b, 0xff9966, 0xb08b6b,
          ]
    ).map((c) => new T.Color(c));
    shades.forEach((s, i) => tiles.setColorAt(i, palette[s]));
    tiles.instanceColor!.needsUpdate = true;
    mint.color.set(dark ? 0xbeffcf : 0xf2fff1);
    glass.uniforms.night.value = Number(dark);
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
  let id = 0,
    elapsed = 0,
    last = 0;
  function draw(ms: number) {
    if (last) elapsed += Math.min(ms - last, 80);
    last = ms;
    const t = (elapsed * 0.001) % 10,
      phase = (t * Math.PI) / 5;
    const ease = (a: number, b: number) => T.MathUtils.smoothstep(t, a, b);
    world.rotation.y = 0.022 * Math.sin(phase);
    // Carry the block by its sides, clear the column, then lower it into the socket.
    const lift = ease(1.45, 3.95),
      insert = ease(3.85, 4.85),
      seat = ease(4.85, 5.55);
    const release = ease(5.6, 6.1),
      returning = ease(7, 9.55);
    const y = -2.05 + 6.42 * lift - 0.87 * seat;
    const z = 2.7 * (1 - insert);
    const reset = ease(7.25, 9.55);
    piece.position.set(
      7,
      y - 5.55 * reset + 1.58 * Math.sin(Math.PI * ease(7.25, 8.8)),
      z + 2.7 * ease(7.54, 8.28),
    );
    const approach = 1 - ease(0.3, 1.03) + release;
    const gripY =
      y -
      5.55 * returning +
      0.38 * approach +
      0.105 * Math.sin(phase * 3) * approach;
    const gripZ = z + 2.7 * returning;
    claw.position.set(7 + 1.22 * approach, gripY, gripZ);
    const gap = 0.91 + 0.25 * (1 - ease(1.03, 1.42) + ease(5.55, 5.92));
    jaws[0].position.z = -gap;
    jaws[1].position.z = gap;
    robot.position.set(9.72, gripY + 0.38, gripZ);
    arm.position.set((claw.position.x + 0.72 + 9.2) / 2, gripY, gripZ);
    arm.scale.x = 9.2 - claw.position.x - 0.72;
    // A short acknowledgement once the jaws clear the socket.
    const nod = ease(6.05, 6.47) - ease(6.47, 7.06);
    signal.emissiveIntensity = 0.46 * (ease(5.55, 6.14) - ease(6.35, 7.18));
    head.rotation.set(
      -0.12 + 0.18 * approach + 0.23 * nod,
      -0.28 - 0.14 * nod,
      0.035,
    );
    const blink = ease(2.4, 2.48) - ease(2.48, 2.6);
    for (const eye of eyes) eye.scale.y = 0.46 - 0.37 * blink - 0.11 * nod;
    for (const { path, bead, sign } of tracks)
      path.getPointAt((1 + (sign * t) / 10) % 1, bead.position);
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    id = requestAnimationFrame(draw);
  }
  function play(active: boolean) {
    cancelAnimationFrame(id);
    last = 0;
    if (active) id = requestAnimationFrame(draw);
    else {
      renderer.clear();
      delete canvas.dataset.ready;
    }
  }
  return {
    play,
    dispose() {
      play(false);
      resize.disconnect();
      observer.disconnect();
      tiles.dispose();
      for (const resource of [
        cube,
        clay,
        mint,
        face,
        peach,
        signal,
        led,
        sphere,
        ...tracks.map((t) => t.tube),
        glass,
        plane,
        shadow,
        renderer,
      ])
        resource.dispose();
    },
  };
}
