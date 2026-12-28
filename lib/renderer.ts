import { daylight, assembly } from "./daylight";
import * as T from "three/webgpu";
export type Frame = {
  light?: boolean;
  progress?: number;
  w: number;
  h: number;
  scale: number;
  yaw: number;
  pitch: number;
  spread: number;
  phase: number;
  hero?: {
    weights: number[];
    x: number;
    y: number;
    strength: number;
    wave: number;
  };
};
function gpu(renderer: T.WebGPURenderer, ratio: number) {
  let studio:
    ReturnType<typeof daylight> | ReturnType<typeof assembly> | undefined;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  camera.position.z = 20;
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  return {
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
    },
    render(f: Frame) {
      camera.right = f.w / (2 * f.scale);
      camera.left = -camera.right;
      camera.top = f.h / (2 * f.scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      if (!studio) {
        studio = f.hero ? daylight(false) : assembly();
        scene.add(studio.mesh);
      }
      studio.update(f);
      renderer.render(scene, camera);
      return {
        vertices: studio.mesh.geometry.getAttribute("position").count,
        draws: renderer.info.render.drawCalls,
      };
    },
    dispose() {
      studio?.dispose();
      renderer.dispose();
    },
  };
}

export async function initialize(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  forceWebGL: boolean,
  ratio: number,
) {
  const { renderer, backend } = await studioRenderer(canvas, forceWebGL);
  return { driver: gpu(renderer, ratio), backend };
}

export async function studioRenderer(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  forceWebGL: boolean,
) {
  const renderer = new T.WebGPURenderer({
    canvas,
    forceWebGL,
    alpha: true,
    antialias: true,
  });
  try {
    await renderer.init();
    return {
      renderer,
      backend: "isWebGPUBackend" in renderer.backend ? "WebGPU" : "WebGL2",
    };
  } catch (error) {
    try {
      renderer.dispose();
    } catch {
      /* Preserve the initialization error. */
    }
    throw error;
  }
}
export function layer(driver: ReturnType<typeof gpu>) {
  return {
    draw: driver.render,
    resize: driver.resize,
    dispose: driver.dispose,
  };
}
