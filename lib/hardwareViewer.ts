import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

// Opening yaw, pitch and fraction of the viewport available to the bounds.
const framing: Record<string, [number, number, number]> = {
  "/models/showcase/flipper-zero.glb": [24, 16, 0.92],
  "/models/showcase/espressif-esp32-s3-box-3.glb": [28, 17, 0.9],
  "/models/showcase/m5stack-m5dial.glb": [26, 19, 0.94],
  "/models/showcase/seeed-studio-xiao-esp32s3-sense.glb": [31, 23, 0.93],
};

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
  const [azimuth, elevation, fill] = framing[url] ?? [32, 22, 0.89];
  const openingYaw = T.MathUtils.degToRad(azimuth),
    openingPitch = T.MathUtils.degToRad(elevation),
    corners: T.Vector3[] = [],
    view = new T.Vector3();
  let dead = false,
    loaded = false,
    frame = 0,
    yaw = openingYaw,
    pitch = openingPitch,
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
      camera.position.setFromSphericalCoords(
        1,
        Math.PI / 2 - pitch,
        yaw + tilt,
      );
      camera.lookAt(0, 0, 0);
      // Fit all eight bounds corners inside the frustum, including near edges.
      const inverse = camera.quaternion.clone().invert();
      const halfHeight = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * fill;
      let distance = 0;
      for (const corner of corners) {
        view.copy(corner).applyQuaternion(inverse);
        distance = Math.max(
          distance,
          view.z +
            Math.max(Math.abs(view.x) / camera.aspect, Math.abs(view.y)) /
              halfHeight,
        );
      }
      camera.position.multiplyScalar(distance);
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
      const box = new T.Box3().setFromObject(root, true);
      const bounds = box.getBoundingSphere(new T.Sphere());
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z])
            corners.push(
              new T.Vector3(x, y, z)
                .sub(bounds.center)
                .divideScalar(bounds.radius),
            );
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
      yaw = openingYaw;
      pitch = openingPitch;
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
