import { glyphs, width, height } from "./glyphs.mjs";
import * as T from "three/webgpu";
import {
  attribute,
  texture,
  screenCoordinate,
  uniform,
  mix,
  vec3,
  vec2,
  uv,
  smoothstep,
  varying,
  fract,
} from "three/tsl";
import { sculpture } from "./sculpture";

type Model = ReturnType<typeof sculpture>;
export type Frame = {
  w: number;
  h: number;
  scale: number;
  yaw: number;
  pitch: number;
  spread: number;
  phase: number;
};
function gpu(renderer: T.WebGPURenderer, ratio: number) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
  camera.position.z = 20;
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  const spread = uniform(0),
    phase = uniform(1),
    radius = uniform(0.09);
  const dot = attribute("targetXYZ", "vec3"),
    ink = attribute("phosphor", "vec3"),
    layer = attribute("planeIndex", "float");
  const mat = new T.SpriteNodeMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  // Sample a tiled, hand-lettered bitmap in screen space. Each sprite contributes
  // light to shared glyphs, preserving readable characters while the part turns.
  const sheet = new T.DataTexture(glyphs(), width, height);
  sheet.magFilter = sheet.minFilter = T.NearestFilter;
  sheet.wrapS = sheet.wrapT = T.RepeatWrapping;
  sheet.needsUpdate = true;
  const char = texture(
    sheet,
    screenCoordinate.div(vec2(width * ratio, height * ratio)),
  );
  const bits = attribute("lattice", "vec3");
  const resolve = smoothstep(0, 0.79, phase.sub(dot.x.add(4).mul(0.025)));
  mat.positionNode = mix(bits, dot.add(vec3(0, layer.mul(spread), 0)), resolve);
  const grain = fract(
    dot
      .dot(vec3(12.9898, 78.233, 37.719))
      .sin()
      .mul(43758.5453),
  );
  const brightness = grain.mul(0.28).add(0.77).mul(dot.z.mul(0.035).add(1));
  const gain = uniform(0.1);
  mat.scaleNode = vec2(radius);
  const power = varying(mix(0.3, ink.g, resolve).mul(brightness));
  const dist = uv().sub(0.5).length();
  const core = smoothstep(0.045, 0.135, dist).oneMinus();
  const glow = smoothstep(0.03, 0.5, dist).oneMinus();
  mat.colorNode = char.rgb
    .mul(char.rgb)
    .mul(char.a.mul(glow).mul(0.69))
    .add(vec3(0.15, 1, 0.4).mul(core.mul(2.78).add(glow.mul(0.086))));
  mat.opacityNode = power.mul(gain).mul(glow);
  let mesh: T.Mesh<T.InstancedBufferGeometry, T.SpriteNodeMaterial> | undefined;
  return {
    set(model: Model) {
      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      const geo = new T.InstancedBufferGeometry();
      const quad = new T.PlaneGeometry();
      geo.index = quad.index;
      geo.setAttribute("position", quad.attributes.position);
      geo.setAttribute("uv", quad.attributes.uv);
      geo.setAttribute("normal", quad.attributes.normal);
      geo.setAttribute(
        "targetXYZ",
        new T.InstancedBufferAttribute(new Float32Array(model.dots), 3),
      );
      geo.setAttribute(
        "phosphor",
        new T.InstancedBufferAttribute(new Float32Array(model.colors), 3),
      );
      geo.setAttribute(
        "planeIndex",
        new T.InstancedBufferAttribute(new Float32Array(model.layers), 1),
      );
      geo.setAttribute(
        "lattice",
        new T.InstancedBufferAttribute(model.lattice, 3),
      );
      geo.instanceCount = model.layers.length;
      mesh = new T.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
    },
    resize(w: number, h: number) {
      renderer.setSize(w, h, false);
    },
    render(f: Frame) {
      camera.right = f.w / (2 * f.scale);
      camera.left = -camera.right;
      camera.top = f.h / (2 * f.scale);
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      mesh!.rotation.set(f.pitch, f.yaw, 0, "XYZ");
      phase.value = f.phase;
      spread.value = f.spread;
      radius.value = 12 / f.scale;
      gain.value = Math.min(0.38, 0.26 * (f.scale / 56) ** 1.65);
      renderer.render(scene, camera);
      return renderer.info.render.drawCalls;
    },
    dispose() {
      mesh?.geometry.dispose();
      sheet.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}

export async function initialize(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  forceWebGL: boolean,
  ratio: number,
) {
  const renderer = new T.WebGPURenderer({
    canvas,
    forceWebGL,
    alpha: true,
    antialias: false,
  });
  try {
    await renderer.init();
    return {
      driver: gpu(renderer, ratio),
      backend: "isWebGPUBackend" in renderer.backend ? "WebGPU" : "WebGL2",
    };
  } catch (error) {
    try {
      renderer.dispose();
    } catch { /* Preserve the initialization error. */ }
    throw error;
  }
}
export function layer(driver: ReturnType<typeof gpu>) {
  let mode = -1,
    instances = 0;
  return {
    draw(f: Frame, next: number) {
      if (next !== mode) {
        const model = sculpture(next);
        driver.set(model);
        instances = model.layers.length;
        mode = next;
      }
      return { instances, draws: driver.render(f) };
    },
    resize: driver.resize,
    dispose: driver.dispose,
  };
}
