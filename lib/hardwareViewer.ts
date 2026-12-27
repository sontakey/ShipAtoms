import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

export function mount(
  canvas: HTMLCanvasElement,
  url: string,
  ready: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.01, 100);
  const key = new T.DirectionalLight(0xfff6e8, 2.5),
    rim = new T.DirectionalLight(0xd6eeff, 3);
  key.position.set(4, 6, 5);
  rim.position.set(-3, 4, -4);
  scene.add(new T.HemisphereLight(0xffffff, 0xbccbd5, 2), key, rim);
  let dead = false,
    loaded = false,
    frame = 0,
    yaw = 0.32,
    pitch = 0.14,
    tilt = 0;
  function draw() {
    if (dead || !loaded || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const distance =
        1.08 /
        Math.sin(
          Math.atan(
            Math.tan((16 * Math.PI) / 180) * Math.min(camera.aspect, 1),
          ),
        );
      camera.position.setFromSphericalCoords(
        distance,
        Math.PI / 2 - pitch,
        yaw + tilt,
      );
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    });
  }
  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  const draco = new DRACOLoader().setDecoderPath("/draco/").setWorkerLimit(1);
  function dispose(root: T.Object3D) {
    root.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      obj.geometry.dispose();
      for (const mat of [obj.material].flat()) {
        for (const value of Object.values(mat))
          if (value instanceof T.Texture) value.dispose();
        mat.dispose();
      }
    });
  }
  new GLTFLoader()
    .setDRACOLoader(draco)
    .loadAsync(url)
    .then(({ scene: root }) => {
      if (dead) return dispose(root);
      const bounds = new T.Box3()
        .setFromObject(root, true)
        .getBoundingSphere(new T.Sphere());
      const pivot = new T.Group();
      pivot.add(root);
      pivot.scale.setScalar(1 / bounds.radius);
      pivot.position.copy(bounds.center).multiplyScalar(-1 / bounds.radius);
      scene.add(pivot);
      loaded = true;
      draw();
      ready();
    })
    .catch(() => {
      /* Leave the product photograph visible if decoding fails. */
    })
    .finally(() => draco.dispose());
  return {
    rotate(x: number, y: number) {
      tilt = 0;
      yaw += x;
      pitch = T.MathUtils.clamp(pitch + y, -1.45, 1.45);
      draw();
    },
    hover(x: number) {
      tilt = x * 0.22;
      draw();
    },
    reset() {
      yaw = 0.32;
      pitch = 0.14;
      tilt = 0;
      draw();
    },
    dispose() {
      dead = true;
      resize.disconnect();
      cancelAnimationFrame(frame);
      dispose(scene);
      renderer.dispose();
    },
  };
}
