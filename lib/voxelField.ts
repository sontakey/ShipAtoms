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
  const sun = new T.DirectionalLight(0xfff2db, 2.1);
  sun.position.set(4, 9, 1);
  scene.add(sun, new T.HemisphereLight(0xffffff, 0x90b6af, 1.75));
  const geo = new RoundedBoxGeometry(1, 1, 1, 2, 0.105),
    mat = new T.MeshStandardMaterial({ roughness: 0.82 });
  const mesh = new T.InstancedMesh(geo, mat, Math.max(256, blocks.length));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const transform = new T.Object3D(),
    color = new T.Color();
  function draw() {
    const dark = document.documentElement.dataset.theme === "dark";
    mesh.count = blocks.length;
    blocks.forEach(([x, y, z, size, tint], i) => {
      transform.position.set(x, y, z);
      transform.scale.setScalar(size);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, color.set(tint).multiplyScalar(dark ? 0.76 : 1));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.style.opacity = "1";
  }
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    draw();
  });
  resize.observe(canvas);
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return {
    update(next: Block[]) {
      blocks = next;
      draw();
    },
    dispose() {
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
