import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Board, Point } from "@/lib/pcb-art-studio/design";

export type PcbHole = {
  x: number;
  y: number;
  r: number;
  slot: number;
  pad: boolean;
};

export type PcbBoardSpec = {
  w: number;
  h: number;
  thickness: number;
  outline: Point[];
  holes: PcbHole[];
  cells: Uint8Array;
  W: number;
  H: number;
  mask: string;
  finish: string;
  light?: boolean;
  windows?: boolean;
  label?: string;
};

export type PcbRenderMode = "pbr" | "raytracing" | "raytraced";

export type PcbStats = {
  fps: number;
  dpr: number;
  mode: PcbRenderMode;
  samples: number;
};

export function boardToSpec(b: Board, label?: string): PcbBoardSpec {
  return {
    w: b.w,
    h: b.h,
    thickness: b.thickness,
    outline: b.outline,
    holes: b.holes,
    cells: b.cells,
    W: b.W,
    H: b.H,
    mask: b.d.mask,
    finish: b.d.finish,
    light: b.d.light,
    windows: b.d.windows,
    label,
  };
}

type MaskProfile = {
  base: [number, number, number];
  covered: [number, number, number];
  roughness: number;
  coveredRoughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  ink: [number, number, number];
  fr4EdgeTint: [number, number, number];
};

const MASK_PROFILES: Record<string, MaskProfile> = {
  Black: {
    base: [16, 20, 24],
    covered: [32, 39, 46],
    roughness: 0.17,
    coveredRoughness: 0.12,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    ink: [244, 245, 239],
    fr4EdgeTint: [152, 139, 98],
  },
  "Matte Black": {
    base: [23, 25, 28],
    covered: [36, 39, 44],
    roughness: 0.56,
    coveredRoughness: 0.48,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    ink: [242, 243, 237],
    fr4EdgeTint: [138, 128, 92],
  },
  White: {
    base: [236, 235, 229],
    covered: [216, 214, 205],
    roughness: 0.2,
    coveredRoughness: 0.16,
    clearcoat: 0.88,
    clearcoatRoughness: 0.09,
    ink: [24, 29, 26],
    fr4EdgeTint: [176, 165, 124],
  },
  Green: {
    base: [9, 86, 60],
    covered: [22, 122, 84],
    roughness: 0.16,
    coveredRoughness: 0.11,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    ink: [245, 246, 241],
    fr4EdgeTint: [166, 158, 108],
  },
  Blue: {
    base: [14, 62, 108],
    covered: [28, 92, 148],
    roughness: 0.17,
    coveredRoughness: 0.12,
    clearcoat: 0.94,
    clearcoatRoughness: 0.07,
    ink: [245, 246, 241],
    fr4EdgeTint: [158, 150, 108],
  },
  Red: {
    base: [132, 32, 38],
    covered: [168, 48, 54],
    roughness: 0.17,
    coveredRoughness: 0.12,
    clearcoat: 0.94,
    clearcoatRoughness: 0.07,
    ink: [246, 246, 241],
    fr4EdgeTint: [164, 150, 108],
  },
  Purple: {
    base: [74, 32, 104],
    covered: [104, 52, 138],
    roughness: 0.16,
    coveredRoughness: 0.11,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
    ink: [246, 246, 241],
    fr4EdgeTint: [156, 146, 106],
  },
};

function getMaskProfile(name: string): MaskProfile {
  return MASK_PROFILES[name] || MASK_PROFILES.Black;
}

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function createStudioHdrEnvironment(): THREE.DataTexture {
  const width = 256;
  const height = 128;
  const data = new Float32Array(width * height * 4);

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const theta = v * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = u * Math.PI * 2;
      const dx = sinT * Math.cos(phi);
      const dy = cosT;
      const dz = sinT * Math.sin(phi);

      let r = 0.24;
      let g = 0.26;
      let b = 0.25;

      if (dy > 0) {
        const sky = Math.pow(dy, 0.7);
        r = 0.22 + 0.55 * sky;
        g = 0.25 + 0.56 * sky;
        b = 0.24 + 0.54 * sky;
      } else {
        const bounce = Math.min(1, -dy * 1.4);
        r = 0.18 + 0.24 * bounce;
        g = 0.22 + 0.3 * bounce;
        b = 0.2 + 0.25 * bounce;
      }

      // Dark studio contrast flags on left/right horizon for high-contrast ENIG gold reflections
      const sideFlag = Math.exp(-Math.pow(dy * 3.8, 2)) * Math.exp(-Math.pow(dz * 2.5, 2));
      r *= 1 - 0.55 * sideFlag;
      g *= 1 - 0.55 * sideFlag;
      b *= 1 - 0.55 * sideFlag;

      // Key overhead studio softbox
      const kDot = Math.max(0, dx * -0.35 + dy * 0.84 + dz * 0.42);
      const keyBox = Math.pow(kDot, 16) * 4.4;
      r += keyBox * 1.04;
      g += keyBox * 1.01;
      b += keyBox * 0.96;

      // Crisp specular strip light sweeping across ENIG gold
      const sDot = Math.max(0, dx * 0.58 + dy * 0.58 + dz * 0.57);
      const strip = Math.pow(sDot, 42) * 8.2;
      r += strip * 1.06;
      g += strip * 1.03;
      b += strip * 0.98;

      // Cool mint rim strip on back-left edge for PCB bevel & fiberglass edge glint
      const rDot = Math.max(0, dx * -0.72 + dy * 0.45 + dz * -0.52);
      const rim = Math.pow(rDot, 22) * 3.6;
      r += rim * 0.86;
      g += rim * 1.04;
      b += rim * 0.96;

      // Secondary warm accent strip for oblique gold highlights
      const aDot = Math.max(0, dx * 0.22 + dy * 0.34 + dz * -0.91);
      const accent = Math.pow(aDot, 28) * 3.2;
      r += accent * 1.05;
      g += accent * 0.98;
      b += accent * 0.9;

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 1.0;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createFr4EdgeTexture(tint: [number, number, number]): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(c.width, c.height);

  for (let y = 0; y < c.height; y++) {
    const v = y / c.height;
    const ply = Math.sin(v * Math.PI * 14) * 10 + Math.sin(v * Math.PI * 34) * 5;
    const edgeDark = v < 0.08 || v > 0.92 ? -22 : 0;
    for (let x = 0; x < c.width; x++) {
      const mill = Math.sin(x * 0.85) * 4 + (hash2(x, y) - 0.5) * 11;
      const weave = Math.sin(x * 0.22 + (y % 4) * 1.4) * 6;
      const delta = ply + edgeDark + mill + weave;
      const idx = (y * c.width + x) * 4;
      img.data[idx] = Math.max(0, Math.min(255, tint[0] + delta));
      img.data[idx + 1] = Math.max(0, Math.min(255, tint[1] + delta * 0.96));
      img.data[idx + 2] = Math.max(0, Math.min(255, tint[2] + delta * 0.78));
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, "rgba(18, 46, 36, 0.34)");
  grad.addColorStop(0.45, "rgba(18, 46, 36, 0.16)");
  grad.addColorStop(0.78, "rgba(18, 46, 36, 0.04)");
  grad.addColorStop(1, "rgba(18, 46, 36, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type PcbMaps = {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughMetal: THREE.CanvasTexture;
  clearcoat: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture | null;
  dispose: () => void;
};

function buildPcbMaps(spec: PcbBoardSpec): PcbMaps {
  const { W, H, cells, holes, mask, finish, light } = spec;
  const profile = getMaskProfile(mask);
  const isEnig = finish === "ENIG Gold";

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = W;
  albedoCanvas.height = H;
  const albedoCtx = albedoCanvas.getContext("2d")!;
  const albedoImg = albedoCtx.createImageData(W, H);

  const rmCanvas = document.createElement("canvas");
  rmCanvas.width = W;
  rmCanvas.height = H;
  const rmCtx = rmCanvas.getContext("2d")!;
  const rmImg = rmCtx.createImageData(W, H);

  const ccCanvas = document.createElement("canvas");
  ccCanvas.width = W;
  ccCanvas.height = H;
  const ccCtx = ccCanvas.getContext("2d")!;
  const ccImg = ccCtx.createImageData(W, H);

  const normalCanvas = document.createElement("canvas");
  normalCanvas.width = W;
  normalCanvas.height = H;
  const normalCtx = normalCanvas.getContext("2d")!;
  const normalImg = normalCtx.createImageData(W, H);

  let emissiveCanvas: HTMLCanvasElement | null = null;
  let emissiveImg: ImageData | null = null;
  if (light) {
    emissiveCanvas = document.createElement("canvas");
    emissiveCanvas.width = W;
    emissiveCanvas.height = H;
    emissiveImg = emissiveCanvas.getContext("2d")!.createImageData(W, H);
  }

  const heightField = new Float32Array(W * H);
  const platedHoles = holes.filter((p) => p.pad);

  for (let j = 0; j < H; j++) {
    const yMm = (j + 0.5) * (spec.h / H);
    const wy = Math.sin(j * 0.92);
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      const xMm = (i + 0.5) * (spec.w / W);
      let c = cells[k];

      for (let hIdx = 0; hIdx < platedHoles.length; hIdx++) {
        const p = platedHoles[hIdx];
        if (Math.hypot(xMm - p.x, yMm - p.y) < p.r + 0.48) {
          c = 2;
          break;
        }
      }

      const wx = Math.sin(i * 0.92);
      const weave = wx * wy;
      const grain = (hash2(i, j) - 0.5) * 2;

      let r = profile.base[0];
      let g = profile.base[1];
      let b = profile.base[2];
      let rough = profile.roughness;
      let metal = 0.0;
      let clearcoat = profile.clearcoat;
      let hVal = 0.38;

      if (c === 0) {
        const wDelta = weave * (mask === "Matte Black" ? 1.5 : 2.2) + grain * 1.4;
        r += wDelta;
        g += wDelta;
        b += wDelta;
        rough = profile.roughness + grain * 0.015;
        hVal = 0.38 + weave * 0.035;
      } else if (c === 1) {
        const wDelta = weave * 0.8 + grain * 1.0;
        r = profile.covered[0] + wDelta;
        g = profile.covered[1] + wDelta;
        b = profile.covered[2] + wDelta;
        rough = profile.coveredRoughness + grain * 0.01;
        clearcoat = Math.min(1, profile.clearcoat + 0.03);
        hVal = 0.78 + weave * 0.01;
      } else if (c === 2) {
        if (isEnig) {
          const brushed = (smoothNoise(i * 0.18, j * 0.65) - 0.5) * 8 + grain * 3.5;
          r = 244 + brushed;
          g = 198 + brushed * 0.86;
          b = 88 + brushed * 0.55;
          rough = 0.125 + smoothNoise(i * 0.25, j * 0.25) * 0.045;
          metal = 0.985;
          clearcoat = 0.0;
          hVal = 0.26 + grain * 0.012;
        } else {
          const lump = smoothNoise(i * 0.14, j * 0.14);
          const shade = (lump - 0.5) * 14 + grain * 3;
          r = 212 + shade;
          g = 219 + shade;
          b = 225 + shade;
          rough = 0.23 + lump * 0.09;
          metal = 0.935;
          clearcoat = 0.0;
          hVal = 0.34 + lump * 0.14;
        }
      } else if (c === 3) {
        const inkGrain = grain * 2.5;
        r = profile.ink[0] + inkGrain;
        g = profile.ink[1] + inkGrain;
        b = profile.ink[2] + inkGrain;
        rough = 0.46 + grain * 0.03;
        metal = 0.0;
        clearcoat = 0.14;
        hVal = 0.66 + grain * 0.025;
      } else {
        const glassWeave = Math.sin(i * 1.15) * Math.sin(j * 1.15) * 10 + grain * 4;
        if (light) {
          r = 255;
          g = 228 + glassWeave * 0.5;
          b = 148 + glassWeave * 0.5;
          if (emissiveImg) {
            emissiveImg.data[k * 4] = 255;
            emissiveImg.data[k * 4 + 1] = 204;
            emissiveImg.data[k * 4 + 2] = 98;
            emissiveImg.data[k * 4 + 3] = 255;
          }
        } else {
          r = 198 + glassWeave;
          g = 178 + glassWeave * 0.9;
          b = 122 + glassWeave * 0.7;
        }
        rough = 0.44 + grain * 0.03;
        metal = 0.0;
        clearcoat = 0.22;
        hVal = 0.12 + weave * 0.055;
      }

      const o = k * 4;
      albedoImg.data[o] = Math.max(0, Math.min(255, r));
      albedoImg.data[o + 1] = Math.max(0, Math.min(255, g));
      albedoImg.data[o + 2] = Math.max(0, Math.min(255, b));
      albedoImg.data[o + 3] = 255;

      rmImg.data[o] = 0;
      rmImg.data[o + 1] = Math.max(0, Math.min(255, Math.round(rough * 255)));
      rmImg.data[o + 2] = Math.max(0, Math.min(255, Math.round(metal * 255)));
      rmImg.data[o + 3] = 255;

      const ccByte = Math.max(0, Math.min(255, Math.round(clearcoat * 255)));
      ccImg.data[o] = ccByte;
      ccImg.data[o + 1] = ccByte;
      ccImg.data[o + 2] = ccByte;
      ccImg.data[o + 3] = 255;

      heightField[k] = hVal;
    }
  }

  const strength = 2.6;
  for (let j = 0; j < H; j++) {
    const jm = Math.max(0, j - 1);
    const jp = Math.min(H - 1, j + 1);
    for (let i = 0; i < W; i++) {
      const im = Math.max(0, i - 1);
      const ip = Math.min(W - 1, i + 1);

      const tl = heightField[jm * W + im];
      const t = heightField[jm * W + i];
      const tr = heightField[jm * W + ip];
      const l = heightField[j * W + im];
      const r = heightField[j * W + ip];
      const bl = heightField[jp * W + im];
      const b = heightField[jp * W + i];
      const br = heightField[jp * W + ip];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, dz);

      const o = (j * W + i) * 4;
      normalImg.data[o] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      normalImg.data[o + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      normalImg.data[o + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      normalImg.data[o + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  rmCtx.putImageData(rmImg, 0, 0);
  ccCtx.putImageData(ccImg, 0, 0);
  normalCtx.putImageData(normalImg, 0, 0);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  const normal = new THREE.CanvasTexture(normalCanvas);
  normal.colorSpace = THREE.LinearSRGBColorSpace;
  const roughMetal = new THREE.CanvasTexture(rmCanvas);
  roughMetal.colorSpace = THREE.LinearSRGBColorSpace;
  const clearcoat = new THREE.CanvasTexture(ccCanvas);
  clearcoat.colorSpace = THREE.LinearSRGBColorSpace;

  let emissive: THREE.CanvasTexture | null = null;
  if (emissiveCanvas && emissiveImg) {
    emissiveCanvas.getContext("2d")!.putImageData(emissiveImg, 0, 0);
    emissive = new THREE.CanvasTexture(emissiveCanvas);
    emissive.colorSpace = THREE.SRGBColorSpace;
  }

  for (const tex of [albedo, normal, roughMetal, clearcoat, emissive]) {
    if (!tex) continue;
    tex.anisotropy = 8;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
  }

  return {
    albedo,
    normal,
    roughMetal,
    clearcoat,
    emissive,
    dispose() {
      albedo.dispose();
      normal.dispose();
      roughMetal.dispose();
      clearcoat.dispose();
      emissive?.dispose();
    },
  };
}

function isCapableDesktopForPathTracing(renderer: THREE.WebGLRenderer): boolean {
  if (typeof window === "undefined") return false;
  const isTouch = window.matchMedia?.("(pointer: coarse)").matches || navigator.maxTouchPoints > 1;
  if (isTouch || window.innerWidth < 900) return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  if ((navigator.hardwareConcurrency || 2) < 4) return false;
  const gl = renderer.getContext();
  if (!gl || !(gl instanceof WebGL2RenderingContext)) return false;
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  if (dbg) {
    const gpu = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "").toLowerCase();
    if (gpu.includes("swiftshader") || gpu.includes("llvmpipe") || gpu.includes("software")) {
      return false;
    }
  }
  return !!gl.getExtension("EXT_color_buffer_float");
}

export type PcbViewerOptions = {
  canvas: HTMLCanvasElement;
  ptCanvas?: HTMLCanvasElement | null;
  spec: PcbBoardSpec;
  autoTilt?: boolean;
  enableRayTracing?: boolean;
  onStats?: (stats: PcbStats) => void;
};

export type PcbViewerHandle = {
  updateSpec: (spec: PcbBoardSpec) => void;
  setAutoTilt: (enabled: boolean) => void;
  resetView: () => void;
  triggerRayTrace: () => void;
  captureStudioPng: (opts?: { width?: number; height?: number; includeWordmark?: boolean }) => Promise<Blob | null>;
  dispose: () => void;
};

export function createPcbViewer(options: PcbViewerOptions): PcbViewerHandle {
  const { canvas, ptCanvas } = options;
  let currentSpec = options.spec;
  let autoTilt = options.autoTilt ?? true;
  const allowRayTrace = options.enableRayTracing ?? true;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = false;

  const isMobile = typeof window !== "undefined" && (window.innerWidth < 768 || navigator.maxTouchPoints > 1);
  const maxDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2);
  let currentDpr = maxDpr;
  renderer.setPixelRatio(currentDpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 4000);

  const hdrTex = createStudioHdrEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(hdrTex);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.25;

  const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.35);
  keyLight.position.set(-90, 125, 160);
  const rimLight = new THREE.DirectionalLight(0xd9f7e8, 0.65);
  rimLight.position.set(110, -70, -90);
  const fillLight = new THREE.HemisphereLight(0xf6fbf8, 0xcbdcd3, 0.35);
  scene.add(keyLight, rimLight, fillLight);

  const boardGroup = new THREE.Group();
  scene.add(boardGroup);

  const shadowTex = createContactShadowTexture();
  const shadowGeo = new THREE.PlaneGeometry(1, 1);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, -18, -28);
  shadowPlane.rotation.x = -0.35;
  scene.add(shadowPlane);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.rotateSpeed = 0.78;
  controls.zoomSpeed = 0.85;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI - 0.2;

  let boardDisposables: (() => void)[] = [];
  let activeMaps: PcbMaps | null = null;
  let lastGeometryKey = "";
  let frontMaterial: THREE.MeshPhysicalMaterial | null = null;
  let backMaterial: THREE.MeshPhysicalMaterial | null = null;
  let edgeMaterial: THREE.MeshStandardMaterial | null = null;
  let barrelMaterial: THREE.MeshPhysicalMaterial | null = null;

  function geometryKey(s: PcbBoardSpec): string {
    return [
      s.w,
      s.h,
      s.thickness,
      s.outline.length,
      s.holes
        .map(
          (p) =>
            p.x.toFixed(1) +
            "," +
            p.y.toFixed(1) +
            "," +
            p.r.toFixed(2) +
            "," +
            p.slot.toFixed(1) +
            "," +
            (p.pad ? 1 : 0),
        )
        .join(";"),
    ].join("|");
  }

  function positionCameraForBoard(s: PcbBoardSpec) {
    const maxDim = Math.max(s.w, s.h);
    const dist = maxDim * 2.15;
    camera.position.set(-dist * 0.24, -dist * 0.16, dist * 0.96);
    controls.target.set(0, 0, 0);
    controls.minDistance = maxDim * 0.95;
    controls.maxDistance = maxDim * 4.2;
    controls.update();
    shadowPlane.scale.set(s.w * 1.42, s.h * 1.32, 1);
    shadowPlane.position.set(0, -s.h * 0.28, -Math.max(18, maxDim * 0.22));
  }

  function buildBoardMeshes(s: PcbBoardSpec, resetCam: boolean) {
    const gKey = geometryKey(s);
    const profile = getMaskProfile(s.mask);
    const isEnig = s.finish === "ENIG Gold";

    const nextMaps = buildPcbMaps(s);
    for (const tex of [nextMaps.albedo, nextMaps.normal, nextMaps.roughMetal, nextMaps.clearcoat, nextMaps.emissive]) {
      if (!tex) continue;
      tex.repeat.set(1 / s.w, 1 / s.h);
    }

    if (gKey === lastGeometryKey && frontMaterial && backMaterial && edgeMaterial && barrelMaterial) {
      frontMaterial.map = nextMaps.albedo;
      frontMaterial.normalMap = nextMaps.normal;
      frontMaterial.roughnessMap = nextMaps.roughMetal;
      frontMaterial.metalnessMap = nextMaps.roughMetal;
      frontMaterial.clearcoatMap = nextMaps.clearcoat;
      frontMaterial.clearcoatRoughness = profile.clearcoatRoughness;
      frontMaterial.emissiveMap = nextMaps.emissive;
      frontMaterial.emissive.setHex(s.light ? 0xffc75f : 0x000000);
      frontMaterial.emissiveIntensity = s.light ? 1.45 : 0;
      frontMaterial.needsUpdate = true;

      backMaterial.color.setRGB(profile.base[0] / 255, profile.base[1] / 255, profile.base[2] / 255);
      backMaterial.roughness = profile.roughness;
      backMaterial.clearcoat = profile.clearcoat;
      backMaterial.clearcoatRoughness = profile.clearcoatRoughness;
      backMaterial.needsUpdate = true;

      barrelMaterial.color.setHex(isEnig ? 0xf5c85c : 0xd6dde4);
      barrelMaterial.roughness = isEnig ? 0.14 : 0.25;
      barrelMaterial.metalness = isEnig ? 0.98 : 0.93;
      barrelMaterial.needsUpdate = true;

      activeMaps?.dispose();
      activeMaps = nextMaps;
      return;
    }

    for (const fn of boardDisposables) fn();
    boardDisposables = [];
    while (boardGroup.children.length) boardGroup.remove(boardGroup.children[0]);
    activeMaps?.dispose();
    activeMaps = nextMaps;
    lastGeometryKey = gKey;

    const { w, h, thickness } = s;
    const shape = new THREE.Shape(s.outline.map(([x, y]) => new THREE.Vector2(x, h - y)));

    for (const { x, y, r, slot } of s.holes) {
      const holePath = new THREE.Path();
      if (slot > 0) {
        holePath.absarc(x + slot / 2, h - y, r, -Math.PI / 2, Math.PI / 2, false);
        holePath.absarc(x - slot / 2, h - y, r, Math.PI / 2, Math.PI * 1.5, false);
      } else {
        holePath.absarc(x, h - y, r, 0, Math.PI * 2, false);
      }
      shape.holes.push(holePath);
    }

    const bevel = Math.min(0.055, thickness * 0.08);
    const boardGeo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.2, thickness - bevel * 2),
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 48,
    });
    boardGeo.translate(-w / 2, -h / 2, -(thickness - bevel * 2) / 2);
    boardGeo.computeVertexNormals();

    frontMaterial = new THREE.MeshPhysicalMaterial({
      map: nextMaps.albedo,
      normalMap: nextMaps.normal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: nextMaps.roughMetal,
      metalnessMap: nextMaps.roughMetal,
      roughness: 1.0,
      metalness: 1.0,
      clearcoat: 1.0,
      clearcoatMap: nextMaps.clearcoat,
      clearcoatRoughness: profile.clearcoatRoughness,
      ior: 1.52,
      reflectivity: 0.78,
      envMapIntensity: 1.35,
      emissive: new THREE.Color(s.light ? 0xffc75f : 0x000000),
      emissiveMap: nextMaps.emissive,
      emissiveIntensity: s.light ? 1.45 : 0,
    });

    const edgeTex = createFr4EdgeTexture(profile.fr4EdgeTint);
    edgeTex.repeat.set(0.12, 1 / Math.max(0.6, thickness));
    edgeMaterial = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.54,
      metalness: 0.04,
      envMapIntensity: 0.75,
    });

    backMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(profile.base[0] / 255, profile.base[1] / 255, profile.base[2] / 255),
      roughness: profile.roughness,
      metalness: 0.0,
      clearcoat: profile.clearcoat,
      clearcoatRoughness: profile.clearcoatRoughness,
      ior: 1.52,
      envMapIntensity: 1.1,
    });

    const boardMesh = new THREE.Mesh(boardGeo, [frontMaterial, edgeMaterial]);
    boardGroup.add(boardMesh);

    const backShapeGeo = new THREE.ShapeGeometry(shape, 48);
    backShapeGeo.translate(-w / 2, -h / 2, 0);
    const backMesh = new THREE.Mesh(backShapeGeo, backMaterial);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -thickness / 2 - 0.008;
    backMesh.scale.x = -1;
    boardGroup.add(backMesh);

    barrelMaterial = new THREE.MeshPhysicalMaterial({
      color: isEnig ? 0xf5c85c : 0xd6dde4,
      metalness: isEnig ? 0.98 : 0.93,
      roughness: isEnig ? 0.14 : 0.25,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
    });

    for (const p of s.holes) {
      if (p.slot > 0) continue;
      const cx = p.x - w / 2;
      const cy = h - p.y - h / 2;
      if (p.pad) {
        const cylGeo = new THREE.CylinderGeometry(p.r, p.r, thickness + 0.04, 24, 1, true);
        cylGeo.rotateX(Math.PI / 2);
        const cyl = new THREE.Mesh(cylGeo, barrelMaterial);
        cyl.position.set(cx, cy, 0);
        boardGroup.add(cyl);

        const ringGeo = new THREE.RingGeometry(p.r, p.r + 0.45, 24);
        const topRing = new THREE.Mesh(ringGeo, barrelMaterial);
        topRing.position.set(cx, cy, thickness / 2 + 0.025);
        const botRing = new THREE.Mesh(ringGeo, barrelMaterial);
        botRing.rotation.y = Math.PI;
        botRing.position.set(cx, cy, -thickness / 2 - 0.025);
        boardGroup.add(topRing, botRing);
        boardDisposables.push(() => {
          cylGeo.dispose();
          ringGeo.dispose();
        });
      }
    }

    boardDisposables.push(() => {
      boardGeo.dispose();
      backShapeGeo.dispose();
      edgeTex.dispose();
      frontMaterial?.dispose();
      edgeMaterial?.dispose();
      backMaterial?.dispose();
      barrelMaterial?.dispose();
    });

    if (resetCam) positionCameraForBoard(s);
  }

  buildBoardMeshes(currentSpec, true);

  let width = Math.max(1, canvas.clientWidth || 600);
  let height = Math.max(1, canvas.clientHeight || 400);
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || canvas.clientWidth || 600));
    height = Math.max(1, Math.round(rect.height || canvas.clientHeight || 400));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (ptCanvas && ptRenderer) {
      ptRenderer.setSize(width, height, false);
      ptTracer?.updateCamera();
    }
  }
  resize();
  const ro = new ResizeObserver(() => {
    resize();
    cancelPathTrace();
  });
  ro.observe(canvas);

  const canPathTrace = allowRayTrace && !!ptCanvas && isCapableDesktopForPathTracing(renderer);
  let ptRenderer: THREE.WebGLRenderer | null = null;
  let ptTracer: {
    bounces: number;
    renderScale: number;
    tiles: THREE.Vector2;
    samples?: number;
    setSceneAsync: (s: THREE.Scene, c: THREE.Camera) => Promise<void>;
    updateCamera: () => void;
    renderSample: () => void;
    dispose?: () => void;
  } | null = null;
  let ptLoading = false;
  let ptActive = false;
  let ptSamples = 0;
  let ptSettleTimer: ReturnType<typeof setTimeout> | null = null;
  const PT_MAX_SAMPLES = 48;

  function hidePtCanvas() {
    if (ptCanvas) {
      ptCanvas.style.opacity = "0";
      ptCanvas.style.pointerEvents = "none";
    }
  }

  function cancelPathTrace() {
    if (ptSettleTimer) {
      clearTimeout(ptSettleTimer);
      ptSettleTimer = null;
    }
    ptActive = false;
    ptSamples = 0;
    hidePtCanvas();
  }

  async function startPathTrace() {
    if (!canPathTrace || !ptCanvas || disposed || autoTilt) return;
    if (!ptTracer) {
      if (ptLoading) return;
      ptLoading = true;
      try {
        const mod = (await import("three-gpu-pathtracer")) as unknown as {
          WebGLPathTracer?: new (r: THREE.WebGLRenderer) => NonNullable<typeof ptTracer>;
        };
        if (disposed || !mod.WebGLPathTracer) return;
        ptRenderer = new THREE.WebGLRenderer({
          canvas: ptCanvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        ptRenderer.outputColorSpace = THREE.SRGBColorSpace;
        ptRenderer.toneMapping = THREE.AgXToneMapping;
        ptRenderer.toneMappingExposure = 1.1;
        ptRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        ptRenderer.setSize(width, height, false);
        const tracer = new mod.WebGLPathTracer(ptRenderer);
        tracer.bounces = 4;
        tracer.renderScale = 0.85;
        tracer.tiles.set(2, 2);
        ptTracer = tracer;
      } catch {
        ptLoading = false;
        return;
      }
      ptLoading = false;
    }
    if (!ptTracer || disposed) return;
    const prevEnv = scene.environment;
    scene.environment = hdrTex;
    try {
      await ptTracer.setSceneAsync(scene, camera);
    } catch {
      scene.environment = prevEnv;
      return;
    }
    scene.environment = prevEnv;
    ptSamples = 0;
    ptActive = true;
  }

  function schedulePathTrace() {
    if (!canPathTrace || autoTilt) return;
    cancelPathTrace();
    ptSettleTimer = setTimeout(() => {
      void startPathTrace();
    }, 550);
  }

  let userInteracting = false;
  let idleTime = 0;
  controls.addEventListener("start", () => {
    userInteracting = true;
    autoTilt = false;
    cancelPathTrace();
  });
  controls.addEventListener("end", () => {
    userInteracting = false;
    schedulePathTrace();
  });

  let visible = true;
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
    },
    { threshold: 0.01 },
  );
  io.observe(canvas);

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  let frameCount = 0;
  let fpsAccum = 0;
  let smoothedFps = 60;
  let slowFrames = 0;
  let fastFrames = 0;
  let lastStatsEmit = 0;

  function emitStats(now: number) {
    if (!options.onStats || now - lastStatsEmit < 320) return;
    lastStatsEmit = now;
    const mode: PcbRenderMode = ptActive
      ? ptSamples >= PT_MAX_SAMPLES
        ? "raytraced"
        : "raytracing"
      : "pbr";
    options.onStats({
      fps: Math.round(smoothedFps),
      dpr: Number(currentDpr.toFixed(2)),
      mode,
      samples: ptSamples,
    });
  }

  function tick(now: number) {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);
    if (!visible || document.hidden) {
      lastTs = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    if (autoTilt && !userInteracting) {
      idleTime += dt;
      boardGroup.rotation.y = Math.sin(idleTime * 0.65) * 0.32;
      boardGroup.rotation.x = Math.sin(idleTime * 0.42 + 0.6) * 0.14 - 0.06;
      boardGroup.position.y = Math.sin(idleTime * 0.85) * 0.9;
    } else {
      boardGroup.rotation.y += (0 - boardGroup.rotation.y) * Math.min(1, dt * 8);
      boardGroup.rotation.x += (0 - boardGroup.rotation.x) * Math.min(1, dt * 8);
      boardGroup.position.y += (0 - boardGroup.position.y) * Math.min(1, dt * 8);
    }

    controls.update();

    if (ptActive && ptTracer && ptSamples < PT_MAX_SAMPLES) {
      ptTracer.renderSample();
      ptSamples = Math.floor(ptTracer.samples || ptSamples + 1);
      if (ptCanvas && ptSamples >= 4) {
        ptCanvas.style.opacity = String(Math.min(1, (ptSamples - 2) / 10));
      }
      emitStats(now);
      return;
    }

    if (ptActive && ptSamples >= PT_MAX_SAMPLES) {
      emitStats(now);
      return;
    }

    renderer.render(scene, camera);

    frameCount++;
    fpsAccum += dt;
    if (fpsAccum >= 0.45) {
      const instFps = frameCount / fpsAccum;
      smoothedFps = smoothedFps * 0.6 + instFps * 0.4;
      const avgMs = (fpsAccum / frameCount) * 1000;
      if (avgMs > 19.5 && currentDpr > 1.0) {
        slowFrames++;
        fastFrames = 0;
        if (slowFrames >= 2) {
          currentDpr = Math.max(1.0, Number((currentDpr - 0.25).toFixed(2)));
          renderer.setPixelRatio(currentDpr);
          slowFrames = 0;
        }
      } else if (avgMs < 13.5 && currentDpr < maxDpr) {
        fastFrames++;
        slowFrames = 0;
        if (fastFrames >= 5) {
          currentDpr = Math.min(maxDpr, Number((currentDpr + 0.25).toFixed(2)));
          renderer.setPixelRatio(currentDpr);
          fastFrames = 0;
        }
      }
      frameCount = 0;
      fpsAccum = 0;
    }
    emitStats(now);
  }

  rafId = requestAnimationFrame(tick);

  return {
    updateSpec(nextSpec: PcbBoardSpec) {
      const prevGeom = geometryKey(currentSpec);
      currentSpec = nextSpec;
      cancelPathTrace();
      buildBoardMeshes(nextSpec, prevGeom !== geometryKey(nextSpec));
      if (!autoTilt) schedulePathTrace();
    },
    setAutoTilt(enabled: boolean) {
      autoTilt = enabled;
      if (enabled) cancelPathTrace();
      else schedulePathTrace();
    },
    resetView() {
      cancelPathTrace();
      positionCameraForBoard(currentSpec);
      if (!autoTilt) schedulePathTrace();
    },
    triggerRayTrace() {
      autoTilt = false;
      void startPathTrace();
    },
    async captureStudioPng(opts = {}) {
      const outW = opts.width || 1600;
      const outH = opts.height || 1000;
      const includeWordmark = opts.includeWordmark ?? true;

      const prevW = width;
      const prevH = height;
      const prevDpr = renderer.getPixelRatio();
      renderer.setPixelRatio(1);
      camera.aspect = outW / outH;
      camera.updateProjectionMatrix();
      renderer.setSize(outW, outH, false);
      renderer.render(scene, camera);

      const out = document.createElement("canvas");
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext("2d");
      if (!ctx) return null;

      const grad = ctx.createLinearGradient(0, 0, outW, outH);
      grad.addColorStop(0, "#eff8ee");
      grad.addColorStop(1, "#dcece3");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);

      ctx.fillStyle = "rgba(89, 136, 105, 0.22)";
      const step = Math.round(outW / 64);
      for (let y = step; y < outH; y += step) {
        for (let x = step; x < outW; x += step) {
          ctx.fillRect(x, y, 2, 2);
        }
      }

      ctx.drawImage(canvas, 0, 0, outW, outH);

      if (includeWordmark) {
        const pad = Math.round(outW * 0.036);
        ctx.fillStyle = "#153127";
        ctx.font = "600 " + Math.round(outW * 0.02) + "px ui-sans-serif, system-ui, -apple-system, sans-serif";
        ctx.fillText("ShipAtoms", pad, outH - pad);

        ctx.fillStyle = "rgba(21, 49, 39, 0.72)";
        ctx.font = "500 " + Math.round(outW * 0.0135) + "px ui-monospace, SFMono-Regular, monospace";
        const specText =
          currentSpec.w +
          " x " +
          currentSpec.h +
          " x " +
          currentSpec.thickness +
          " mm  /  " +
          currentSpec.mask +
          "  /  " +
          currentSpec.finish;
        const m = ctx.measureText(specText);
        ctx.fillText(specText, outW - pad - m.width, outH - pad);
      }

      renderer.setPixelRatio(prevDpr);
      camera.aspect = prevW / prevH;
      camera.updateProjectionMatrix();
      renderer.setSize(prevW, prevH, false);
      renderer.render(scene, camera);

      return new Promise((resolve) => out.toBlob((blob) => resolve(blob), "image/png"));
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      cancelPathTrace();
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      for (const fn of boardDisposables) fn();
      activeMaps?.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      hdrTex.dispose();
      envRT.dispose();
      pmrem.dispose();
      ptTracer?.dispose?.();
      ptRenderer?.dispose();
      renderer.dispose();
    },
  };
}
