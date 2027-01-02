import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ProceduralEquirectTexture } from "three-gpu-pathtracer";
import {
  cameraFrame,
  MotionClock,
  sampleFilm,
  sampleIntro,
  introSeconds,
  isDetail,
  type FilmCommand,
  type Motion,
} from "./pcb-art-studio/motion";
import type {
  DenoiseMaterial,
  WebGLPathTracer,
} from "three-gpu-pathtracer-webgl";
import {
  surface,
  studioPose,
  finishTint,
  textureDensity,
  type PcbBoardSpec,
} from "./pcb-art-studio/surface";

export { boardToSpec, type PcbBoardSpec } from "./pcb-art-studio/surface";

export type PcbStats = {
  fps: number;
  dpr: number;
  mode: "pbr" | "raytracing" | "raytraced";
  samples: number;
};
export type CaptureOptions = {
  width?: number;
  height?: number;
  includeWordmark?: boolean;
  transparent?: boolean;
  reset?: boolean;
};
export type PcbViewerHandle = {
  updateSpec(spec: PcbBoardSpec): void;
  interrupt(): void;
  pause(paused: boolean): void;
  cinematic(command: FilmCommand): void;
  resetView(view?: "front" | "back" | "studio"): void;
  zoom(factor: number): void;
  captureStudioPng(opts?: CaptureOptions): Promise<Blob | null>;
  dispose(): void;
};
type Options = {
  canvas: HTMLCanvasElement;
  ptCanvas?: HTMLCanvasElement | null;
  spec: PcbBoardSpec;
  card?: boolean;
  intro?: boolean;
  onMotion?: (mode: Motion, seconds: number) => void;
  enableRayTracing?: boolean;
  onStats?: (stats: PcbStats) => void;
};

// A compact half-float panorama. The broad diffusers have feathered edges,
// with narrow strip lights and black flags to delineate the plated metal.
function studioLight(bounce = 0) {
  const hdr = new ProceduralEquirectTexture(512, 256);
  hdr.colorSpace = THREE.LinearSRGBColorSpace;
  hdr.generationCallback = (s, uv, _, color) => {
    const x = Math.cos(s.theta) * Math.sin(s.phi),
      y = Math.cos(s.phi),
      z = Math.sin(s.theta) * Math.sin(s.phi);
    const box = (x: number, w: number) => {
      const t = x / w;
      const fourth = t * t * t * t;
      return 1 / (1 + fourth * fourth);
    };
    const key =
      4.4 *
      box(x + 0.48 + 0.13 * y, 0.32) *
      box(y - 0.55, 0.44) *
      Math.max(0, z);
    const strip =
      4.5 *
      box(x + 0.56 * y - 0.13, 0.07) *
      box(y - 0.43, 0.6) *
      Math.max(0, z);
    const fill =
      2.9 * box(x + 0.56, 0.31) * box(y - 0.37, 0.54) * Math.max(0, -z);
    const edge = 2.4 * box(x + 0.89, 0.14) * box(y - 0.14, 0.59);
    const floor =
      0.09 +
      0.13 * (y + 1) * 0.5 +
      0.46 * box(x + 0.56 * y - 0.36, 0.105) * Math.max(0, z);
    const glint =
      5.8 *
      box(x - 0.38 * y - 0.036, 0.034) *
      box(y - 0.48, 0.47) *
      Math.max(0, z);
    const value =
      bounce +
      glint +
      floor * (1 - 0.84 * box(y - 0.05, 0.12) * box(x + 0.22, 0.48)) +
      key +
      strip +
      fill +
      edge;
    color.setRGB(
      value + 0.12 * key + 0.17 * glint,
      value + 0.045 * fill,
      value + 0.13 * fill - 0.09 * key - 0.17 * glint,
    );
  };
  hdr.update();
  return hdr;
}

function texture(
  bytes: Uint8ClampedArray,
  width: number,
  height: number,
  color = false,
) {
  const tex = new THREE.DataTexture(
    new Uint8Array(bytes.buffer),
    width,
    height,
  );
  tex.flipY = true;
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function laminate() {
  const w = 384,
    h = 96,
    data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const x = i % w,
      y = Math.floor(i / w);
    const ply = 14 * Math.cos(y * 0.51) + 7 * Math.sin(y * 1.34);
    const grain = 9 * Math.sin(x * 0.87) + 8 * Math.sin(x * 971 + y * 811);
    const fiber =
      y < 5 || y > h - 6 ? -69 : ply + grain + 6 * Math.cos(x * 0.33 + y);
    data[4 * i] = 164 + fiber;
    data[4 * i + 1] = 143 + fiber;
    data[4 * i + 2] = 95 + fiber * 0.76;
    data[4 * i + 3] = 255;
  }
  const map = texture(data, w, h, true);
  map.wrapS = THREE.RepeatWrapping;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.57 });
}

function face(
  s: PcbBoardSpec,
  back: boolean,
  card: boolean,
  previous?: THREE.MeshPhysicalMaterial,
) {
  const maps =
    s.prepared?.[back ? 1 : 0] ??
    surface(s, back, textureDensity(s, back, card));
  const tex = (bytes: Uint8ClampedArray, color = false) =>
    texture(bytes, maps.width, maps.height, color);
  const map = tex(maps.rgb, true),
    normalMap = tex(maps.normal),
    packed = tex(maps.properties);
  const windowMap = maps.glow ? tex(maps.glow, true) : null;
  const matte = s.mask === "Matte Black";
  const material = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(1.18, 1.18),
    roughness: 1,
    metalness: 1,
    roughnessMap: packed,
    metalnessMap: packed,
    clearcoat: 1,
    clearcoatMap: packed,
    clearcoatNormalMap: normalMap,
    clearcoatNormalScale: new THREE.Vector2(0.84, 0.84),
    clearcoatRoughness: matte ? 0.52 : 0.185,
    ior: 1.49,
    specularIntensity: matte ? 0.26 : 0.25,
    transmission: windowMap ? 0.16 : 0,
    transmissionMap: windowMap,
    thickness: s.thickness,
    attenuationColor: new THREE.Color(0xffd486),
    attenuationDistance: 2.1,
    emissive: s.light && windowMap ? 0xffdf98 : 0,
    emissiveMap: windowMap,
    emissiveIntensity: s.light ? 2 : 0,
  });
  // Crossfade the actual sRGB albedo in linear light. Only finish changes
  // keep a second set of textures alive, and only for the duration of the fade.
  const mix = { value: previous ? 0 : 1 },
    from = { value: previous?.map ?? map };
  // An even tent fill keeps the metal readable between strips. Simulate a
  // polarizing filter on the two dielectric lobes so the ink and mask
  // remain distinct when the camera moves through a specular reflection.
  const polarizer = { value: 0 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pcbPolarizer = polarizer;
    shader.uniforms.pcbMix = mix;
    shader.uniforms.pcbFrom = from;
    shader.fragmentShader =
      "uniform float pcbMix; uniform float pcbPolarizer; uniform sampler2D pcbFrom;\n" +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          "diffuseColor *= mix(texture2D(pcbFrom, vMapUv), texture2D(map, vMapUv), pcbMix);",
        )
        .replace(
          "#include <lights_fragment_end>",
          `#include <lights_fragment_end>
          float unpolarized = 1.0 - 0.885 * pcbPolarizer;
          material.clearcoat *= unpolarized;
          float pcbReflection = mix(unpolarized, 1.0, metalnessFactor);
          reflectedLight.directSpecular *= pcbReflection;
          reflectedLight.indirectSpecular *= pcbReflection;
          reflectedLight.indirectSpecular += 0.54 * pcbPolarizer * metalnessFactor * diffuseColor.rgb;`,
        )
        .replace(
          "#include <tonemapping_fragment>",
          `#include <tonemapping_fragment>\n      // The punchy AgX print look, before conversion to display sRGB.\n      vec3 film = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(1.27));\n      float luma = dot(film,vec3(.2126,.7152,.0722));\n      gl_FragColor.rgb = max(vec3(0.),mix(vec3(luma),film,1.15)) * 1.08;`,
        );
  };
  return {
    material,
    polarizer,
    fade(t: number) {
      mix.value = t;
      if (t === 1) from.value = map;
    },
    dispose() {
      material.dispose();
      map.dispose();
      normalMap.dispose();
      packed.dispose();
      windowMap?.dispose();
    },
  };
}

function substrate(s: PcbBoardSpec) {
  const { w, h, thickness } = s;
  const shape = new THREE.Shape(
    s.outline.map(([x, y]) => new THREE.Vector2(x, h - y)),
  );
  for (const { x, y, r, slot } of s.holes) {
    const hole = new THREE.Path();
    if (slot) {
      hole.absarc(x + slot / 2, h - y, r, -Math.PI / 2, Math.PI / 2, false);
      hole.absarc(x - slot / 2, h - y, r, Math.PI / 2, Math.PI * 1.5, false);
    } else hole.absarc(x, h - y, r, 0, Math.PI * 2, false);
    shape.holes.push(hole);
  }
  const bevel = 0.052;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - 2 * bevel,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    curveSegments: 18,
  });
  // ExtrudeGeometry puts both lids in group zero, bottom triangles first.
  // Split them instead of masking the front with a second coplanar mesh.
  const [{ count }, sides] = geometry.groups;
  geometry.clearGroups();
  geometry.addGroup(0, count / 2, 1);
  geometry.addGroup(count / 2, count / 2, 0);
  geometry.addGroup(sides.start, sides.count, 2);
  const { uv, position } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    if (i < count) uv.setXY(i, position.getX(i) / w, position.getY(i) / h);
    else uv.setXY(i, uv.getX(i) / 9, (position.getZ(i) + bevel) / thickness);
  }
  geometry.translate(-w / 2, -h / 2, -thickness / 2 + bevel);
  return geometry;
}

function boardModel(
  s: PcbBoardSpec,
  card: boolean,
  previous?: ReturnType<typeof face>[],
) {
  const group = new THREE.Group();
  const faces = [
    face(s, false, card, previous?.[0].material),
    face(s, true, card, previous?.[1].material),
  ];
  const edge = laminate();
  const geo = substrate(s);
  group.add(new THREE.Mesh(geo, [faces[0].material, faces[1].material, edge]));
  const [r, g, b] = finishTint(s.finish);
  const metal = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color().setRGB(
      r / 255,
      g / 255,
      b / 255,
      THREE.SRGBColorSpace,
    ),
    metalness: 0.98,
    roughness: s.finish === "ENIG Gold" ? 0.14 : 0.26,
    side: THREE.DoubleSide,
  });
  const parts: THREE.BufferGeometry[] = [];
  for (const p of s.holes)
    if (p.pad) {
      const x = p.x - s.w / 2,
        y = s.h / 2 - p.y,
        z = s.thickness / 2;
      // One revolved wall includes both 1.8 mm annuli and the plated barrel.
      const barrel = new THREE.LatheGeometry(
        [
          [0.9, -z - 0.002],
          [0.88, -z - 0.028],
          [p.r + 0.03, -z - 0.028],
          [p.r - 0.003, -z],
          [p.r - 0.003, z],
          [p.r + 0.03, z + 0.028],
          [0.88, z + 0.028],
          [0.9, z + 0.002],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
        32,
      );
      barrel.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(barrel, metal);
      mesh.position.set(x, y, 0);
      group.add(mesh);
      parts.push(barrel);
    }
  return {
    group,
    faces,
    dispose() {
      for (const f of faces) f.dispose();
      for (const part of parts) part.dispose();
      geo.dispose();
      metal.dispose();
      edge.map?.dispose();
      edge.dispose();
    },
  };
}

function contactShadow(s: PcbBoardSpec) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  const filters = typeof ctx.filter === "string";
  ctx.fillStyle = "#0b291d";
  if (!filters) {
    // WebKit lacks canvas filters. Paint the outline outside the texture
    // so only its soft shadow lands on the board's contact plane.
    ctx.translate(-canvas.width, 0);
    ctx.shadowOffsetX = canvas.width;
    ctx.shadowColor = ctx.fillStyle;
  }
  ctx.beginPath();
  for (const [x, y] of s.outline)
    ctx.lineTo(58 + (x * 268) / s.w, 58 + (y * 268) / s.h);
  ctx.closePath();
  for (const [blur, opacity] of [
    [16, 0.23],
    [4, 0.28],
  ]) {
    if (filters) ctx.filter = "blur(" + blur + "px)";
    else ctx.shadowBlur = 2 * blur;
    ctx.globalAlpha = opacity;
    ctx.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry((s.w * 384) / 268, (s.h * 384) / 268),
    mat,
  );
  return {
    mesh,
    dispose() {
      map.dispose();
      mat.dispose();
      mesh.geometry.dispose();
    },
  };
}

function capable(renderer: THREE.WebGLRenderer) {
  if (
    matchMedia(
      "(pointer:coarse), (prefers-reduced-motion:reduce), (max-width:899px)",
    ).matches ||
    (navigator.hardwareConcurrency || 2) < 4 ||
    navigator.maxTouchPoints > 1
  )
    return false;
  const gl = renderer.getContext(),
    dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
  return (
    !/swiftshader|llvmpipe|software/i.test(gpu) &&
    !!gl.getExtension("EXT_color_buffer_float")
  );
}

const samples = 48;
export async function createPcbViewer(
  options: Options,
): Promise<PcbViewerHandle> {
  const { canvas, ptCanvas, card = false } = options;
  const motionPreference = matchMedia("(prefers-reduced-motion:reduce)");
  const mobile = matchMedia("(pointer:coarse), (max-width:767px)").matches;
  let spec = options.spec;
  // Let the poster-aligned first draw reach the compositor before starting
  // the camera. The first callback can carry a timestamp from before shader
  // compilation and texture upload, especially on a throttled phone.
  let firstFrame = true;
  const framePose = cameraFrame();
  let lastMotion: Motion | undefined;
  let lastTime = -1;
  function notifyMotion(force = false) {
    if (
      !force &&
      lastMotion === clock.mode &&
      (!clock.cinematic ||
        (isDetail(clock.seconds) === isDetail(lastTime) &&
          Math.abs(clock.seconds - lastTime) < 1 / 30))
    )
      return;
    lastMotion = clock.mode;
    lastTime = clock.seconds;
    options.onMotion?.(lastMotion, lastTime);
  }
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: card ? "low-power" : "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0, 0);
  const maxDpr = Math.min(
    devicePixelRatio || 1,
    card ? 1.25 : mobile ? 1.75 : 2,
  );
  let dpr = maxDpr;
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(30, 1, 0.3, 4000);
  // Overlap GPU setup with CPU work and give pending input a turn between
  // initialization passes. The poster stays in place until the first render.
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const hdr = studioLight();
  let tent: ReturnType<typeof studioLight> | undefined;
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  const env = pmrem.fromEquirectangular(hdr);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.92;
  const key = new THREE.DirectionalLight(0xfff8ec, 1.2),
    rim = new THREE.DirectionalLight(0xe3f8ff, 0.8);
  key.position.set(-85, 110, 150);
  rim.position.set(112, -60, -81);
  let model = boardModel(spec, card);
  let shadow = contactShadow(spec);
  const mount = new THREE.Group();
  mount.add(model.group);
  scene.add(mount, shadow.mesh, key, rim);
  await renderer.compileAsync(scene, camera);
  let reduced = motionPreference.matches;
  const clock = new MotionClock(
    // Only an explicit gallery play action opts into a sweep with reduced motion.
    reduced && !(card && options.intro)
      ? "still"
      : card
        ? "card"
        : options.intro
          ? "intro"
          : "still",
  );
  const controls = new OrbitControls(camera, card ? null : canvas);
  // OrbitControls already maps one finger to orbit and two to dolly + pan.
  controls.enablePan = mobile && !card;
  controls.enableDamping = !reduced;
  controls.dampingFactor = 0.14;
  controls.rotateSpeed = 0.66;
  controls.zoomSpeed = 0.83;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI - 0.15;
  let w = 0,
    h = 0,
    disposed = false,
    visible = true,
    paused = false,
    dragging = false,
    frame = 0;
  let previous: typeof model | undefined,
    fadeStart = 0;
  let mode: PcbStats["mode"] = "pbr",
    fps = 0,
    rendered = 0,
    period = 0,
    last = 0,
    fast = 0;
  let allowTrace =
    !card &&
    !!ptCanvas &&
    options.enableRayTracing !== false &&
    capable(renderer);
  let tracer: WebGLPathTracer | undefined,
    traceRenderer: THREE.WebGLRenderer | undefined;
  let denoise: DenoiseMaterial | undefined;
  const traceMaterials: THREE.MeshPhysicalMaterial[] = [];
  function releaseTraceMaterials() {
    for (const m of traceMaterials) m.dispose();
    traceMaterials.length = 0;
  }
  function releaseTracer() {
    releaseTraceMaterials();
    denoise?.dispose();
    tracer?.dispose();
    traceRenderer?.dispose();
    denoise = undefined;
    tracer = undefined;
    traceRenderer = undefined;
  }
  let epoch = 0,
    settle: ReturnType<typeof setTimeout> | undefined,
    sceneDirty = true;
  const direction = new THREE.Vector3(),
    shift = new THREE.Vector3();
  const stats = () =>
    options.onStats?.({
      mode,
      fps,
      dpr,
      samples: mode === "pbr" ? 0 : Math.floor(tracer?.samples ?? 0),
    });
  function cancelTrace() {
    epoch++;
    clearTimeout(settle);
    settle = undefined;
    if (ptCanvas) {
      ptCanvas.style.transition = "none";
      ptCanvas.style.opacity = "0";
    }
    if (mode !== "pbr") {
      mode = "pbr";
      stats();
    }
  }
  function failTrace() {
    if (disposed) return;
    allowTrace = false;
    cancelTrace();
    releaseTracer();
    wake();
  }
  async function startTrace(ticket: number) {
    if (!allowTrace || !ptCanvas || disposed || ticket !== epoch) return;
    try {
      if (!tracer) {
        // 0.0.31 supplies the HDR texture but removed WebGLPathTracer. The
        // aliased WebGL build is the same MIT library, loaded only on idle.
        const { WebGLPathTracer, DenoiseMaterial } =
          await import("three-gpu-pathtracer-webgl");
        if (disposed || ticket !== epoch) return;
        traceRenderer = new THREE.WebGLRenderer({
          canvas: ptCanvas,
          alpha: true,
          powerPreference: "high-performance",
        });
        traceRenderer.outputColorSpace = renderer.outputColorSpace;
        traceRenderer.toneMapping = renderer.toneMapping;
        traceRenderer.toneMappingExposure = renderer.toneMappingExposure;
        traceRenderer.setPixelRatio(
          Math.min(Math.max(devicePixelRatio, 1.25), 1.5),
        );
        tracer = new WebGLPathTracer(traceRenderer);
        tracer.bounces = 3;
        const filter = (denoise = new DenoiseMaterial({
          sigma: 1.45,
          kSigma: 1.3,
          threshold: 0.04,
        }));
        // Bring the settled image closer to the contrast of the moving PBR pass.
        filter.fragmentShader = filter.fragmentShader.replace(
          "#include <tonemapping_fragment>",
          `#include <tonemapping_fragment>
          vec3 film = pow(max(gl_FragColor.rgb,vec3(0.0)),vec3(1.15));
          float luma = dot(film,vec3(.2126,.7152,.0722));
          gl_FragColor.rgb = max(vec3(0.),mix(vec3(luma),film,1.09)) * 1.045;`,
        );
        // Filter complete samples only. Partial tiles never flash on screen.
        tracer.renderToCanvasCallback = (target, renderer, quad) => {
          if (!tracer || tracer.samples % 1 !== 0) return;
          const pass = quad.material;
          filter.map = target.texture;
          quad.material = filter;
          quad.render(renderer);
          quad.material = pass;
        };
        tracer.tiles.set(2, 2);
        tracer.renderDelay = 0;
        tracer.minSamples = 1;
        tracer.fadeDuration = 0;
        tracer.rasterizeScene = false;
      }
      traceRenderer!.setSize(w, h, false);
      if (sceneDirty) {
        // The tracer samples the equirectangular light directly. The PBR
        // pass keeps its prefiltered texture and contact shadow throughout.
        const traced = new THREE.Scene();
        // A manual orbit can begin mid-shot. Carry the fill and polarizer
        // into that view when replacing raster shading with path tracing.
        const filter = model.faces[0].polarizer.value;
        traced.environment = filter > 0.5 ? (tent ??= studioLight(0.38)) : hdr;
        traced.environmentIntensity = scene.environmentIntensity;
        traced.environmentRotation.copy(scene.environmentRotation);
        releaseTraceMaterials();
        const plates = mount.clone();
        // The WebGL tracer can return black pixels for the second dielectric
        // lobe on Metal. Fold the mask into one specular lobe just for this
        // pass. The physical preview keeps its full clearcoat and relief.
        plates.traverse((node) => {
          if (!(node instanceof THREE.Mesh) || !Array.isArray(node.material))
            return;
          node.material = node.material.map((m) => {
            if (!(m instanceof THREE.MeshPhysicalMaterial) || !m.clearcoatMap)
              return m;
            const copy = m.clone();
            copy.clearcoat = 0;
            copy.clearcoatNormalMap = null;
            copy.clearcoatMap = null;
            copy.specularIntensity =
              (spec.mask === "Matte Black" ? 0.32 : 0.91) * (1 - 0.96 * filter);
            traceMaterials.push(copy);
            return copy;
          });
        });
        traced.add(plates, key.clone(), rim.clone());
        tracer.setScene(traced, camera);
        sceneDirty = false;
      } else tracer.updateCamera();
      ptCanvas.style.transition = "opacity .14s linear";
      mode = "raytracing";
      stats();
      wake();
    } catch {
      failTrace();
    }
  }
  function settleTrace() {
    if (
      !allowTrace ||
      dragging ||
      reduced ||
      clock.mode !== "still" ||
      settle ||
      disposed ||
      paused ||
      !visible ||
      document.hidden
    )
      return;
    const ticket = epoch;
    settle = setTimeout(() => {
      settle = undefined;
      void startTrace(ticket);
    }, 850);
  }
  const defaultFill = mobile || card ? 0.86 : 0.87;
  let homeZoom = 1,
    fitAspect = 1,
    fill = defaultFill;
  function polarize(amount: number) {
    for (const face of model.faces) face.polarizer.value = amount;
  }
  const corner = new THREE.Vector3();
  // Project the real contour. Bounding-box corners would make a coaster
  // breathe as it rolls. The close passes intentionally leave the frame.
  function projectedExtent(remember = false) {
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    let xMax = 0,
      yMax = 0;
    for (const [x, y] of spec.outline) {
      corner
        .set(x - spec.w / 2, spec.h / 2 - y, spec.thickness / 2)
        .applyQuaternion(mount.quaternion)
        .project(camera);
      xMax = Math.max(xMax, Math.abs(corner.x));
      yMax = Math.max(yMax, Math.abs(corner.y));
    }
    if (remember) fitAspect = (camera.aspect * xMax) / yMax;
    return Math.max(xMax, yMax);
  }
  function pose(view: "studio" | "front" | "back" = "studio") {
    const dim = Math.max(spec.w, spec.h);
    const studio = view === "studio";
    // Bring the rear softbox into the foil's reflection. Cut the mask
    // glare on straight-on views so fine lettering stays legible.
    scene.environmentRotation.set(0, view === "back" ? -0.52 : 0, 0);
    scene.environmentIntensity = 0.92;
    polarize(studio ? 0 : 0.9);
    mount.rotation.set(0, 0, studio ? studioPose.roll : 0);
    // Discharge both pan and angular damping before resetting the target.
    controls.enableDamping = false;
    controls.update();
    controls.target.set(0, 0, 0);
    if (controls.enablePan) controls.maxTargetRadius = dim * 0.48;
    controls.minDistance = dim * 0.55;
    controls.maxDistance = dim * 8;
    camera.position
      .set(
        studio ? studioPose.x : 0,
        studio ? studioPose.y : 0,
        view === "back" ? -1 : 1,
      )
      .normalize()
      .multiplyScalar(dim * studioPose.distance);
    controls.update();
    controls.enableDamping = !reduced;
    camera.zoom = 1;
    camera.zoom = (studio || card ? fill : 0.9) / projectedExtent(true);
    if (studio) homeZoom = camera.zoom;
    camera.updateProjectionMatrix();
    sceneDirty = true;
  }
  const radians = Math.PI / 180;
  const lens = Math.tan((camera.fov * radians) / 2);
  const homePitch = Math.atan2(-studioPose.y, Math.hypot(studioPose.x, 1));
  const homeYaw = Math.atan2(studioPose.x, 1);

  function animateCamera() {
    const dim = Math.max(spec.w, spec.h);
    let pitch: number, yaw: number, distance: number, fit: boolean;
    if (clock.cinematic) {
      const f = sampleFilm(clock.seconds, spec.w / spec.h, framePose);
      pitch = f.pitch * radians;
      yaw = 0;
      fit = f.scale <= 1;
      mount.rotation.z = f.roll * radians;
      controls.target
        .set((f.u - 0.5) * spec.w, (0.5 - f.v) * spec.h, 0)
        .applyQuaternion(mount.quaternion);

      // Match the wide framing on either axis. A wide editor looking at a
      // tall board needs a closer detail pass than a portrait view does.
      const ratio = (camera.aspect * spec.h) / spec.w;
      const crop = fit
        ? 1
        : Math.min(1.45, Math.sqrt(Math.max(ratio, 1 / ratio)));
      const span =
        Math.max(spec.h, spec.w / camera.aspect) / (0.88 * f.scale * crop);
      const tangent = Math.tan((f.fov * radians) / 2);
      camera.zoom = lens / tangent;
      distance = span / (2 * tangent);
      // Aim the existing prefiltered strip light at the changing reflection
      // angle. The foil catches it, rough ink stays diffuse, and the mask
      // picks up only the broader clearcoat reflection.
      scene.environmentRotation.set(
        0.52 - pitch,
        -0.255 + f.sweep * 0.7,
        0,
        "XYZ",
      );
      scene.environmentIntensity = 1.06;
      polarize(1 - 0.24 * THREE.MathUtils.smoothstep(f.pitch, 29, 56));
    } else {
      const amount = sampleIntro(clock.seconds);
      const arc =
        Math.sin((2 * Math.PI * clock.seconds) / introSeconds) * amount;
      const travel = card ? 0.52 : 1;
      polarize(travel * (1 - (1 - amount) ** 2));
      pitch = homePitch - travel * (0.425 * amount + 0.032 * arc);
      yaw = homeYaw + travel * (0.24 * amount + 0.11 * arc);
      mount.rotation.z =
        studioPose.roll - travel * (0.34 * amount - 0.07 * arc);
      controls.target.set(0, 0, 0);
      camera.zoom = homeZoom;
      distance = dim * studioPose.distance;
      fit = true;
      scene.environmentRotation.set(
        travel * (0.415 * amount + 0.045 * arc),
        travel * (-0.21 * amount - 0.28 * arc),
        0,
      );
    }
    const axial = Math.cos(pitch);
    camera.position
      .set(Math.sin(yaw) * axial, -Math.sin(pitch), Math.cos(yaw) * axial)
      .multiplyScalar(distance)
      .add(controls.target);
    controls.minDistance = Math.min(dim * 0.55, distance * 0.55);
    controls.maxDistance = Math.max(dim * 8, distance * 2);
    controls.update();
    if (fit) {
      const size = projectedExtent();
      const limit = mobile && !card ? Math.max(fill, 0.88) : 0.94;
      if (size > limit) camera.zoom *= limit / size;
    }
    camera.updateProjectionMatrix();
    sceneDirty = true;
  }
  function resize() {
    const width = canvas.clientWidth || 1,
      height = canvas.clientHeight || 1;
    if (width === w && height === h) return;
    cancelTrace();
    const previousAspect = w && h ? w / h : 0;
    const previousFill = fill;
    // The editor shares its mobile framing with the instant WebP poster.
    // Cards and stand-alone viewers retain their original composition.
    if (!card)
      fill =
        Number(getComputedStyle(canvas).getPropertyValue("--pcb-fill")) ||
        defaultFill;
    w = width;
    h = height;
    camera.aspect = w / h;
    if (mobile) controls.rotateSpeed = 0.66 * Math.min(1, h / 300);
    renderer.setSize(w, h, false);
    if (previousAspect && !card && (mobile || fill !== defaultFill)) {
      // A drawer snap or rotation changes only the available framing. Retain
      // the user's orbit, zoom and two-finger pan, including a flipped board.
      const ratio =
        (fill * Math.min(camera.aspect, fitAspect)) /
        (previousFill * Math.min(previousAspect, fitAspect));
      homeZoom *= ratio;
      camera.zoom *= ratio;
      camera.updateProjectionMatrix();
      // ResizeObserver runs after animation callbacks. setSize clears the
      // drawing buffer, so repaint it before this frame reaches the screen.
      if (visible && !paused && !document.hidden) {
        if (clock.mode !== "still") animateCamera();
        render();
      }
    } else pose();
    wake();
  }
  function render() {
    shadow.mesh.quaternion.copy(mount.quaternion);
    camera.getWorldDirection(direction);
    const scale = Math.max(spec.w, spec.h);
    shift.set(0.006, -0.027, 0).applyQuaternion(camera.quaternion);
    shadow.mesh.position
      .copy(direction)
      .multiplyScalar(0.024)
      .add(shift)
      .multiplyScalar(scale);
    shadow.mesh.material.opacity = Math.min(1, Math.abs(direction.z) * 2.5);
    renderer.render(scene, camera);
  }
  function wake() {
    if (!disposed && !paused && visible && !document.hidden && !frame)
      frame = requestAnimationFrame(tick);
  }
  function governor(now: number) {
    if (!last || now - last > 160) {
      period = now;
      rendered = 0;
      last = now;
      return;
    }
    last = now;
    rendered++;
    if (now - period < 500) return;
    const avg = (now - period) / rendered;
    fps = Math.round(1000 / avg);
    const before = dpr;
    if (avg > 19.4) {
      dpr = Math.max(0.75, dpr - 0.25);
      fast = 0;
    } else if (avg < 17 && ++fast >= 4) {
      dpr = Math.min(maxDpr, dpr + 0.25);
      fast = 0;
    }
    if (dpr !== before) renderer.setPixelRatio(dpr);
    period = now;
    rendered = 0;
    stats();
  }
  function tick(now: number) {
    frame = 0;
    if (disposed || paused || !visible || document.hidden) return;
    if (mode === "raytracing" && tracer && ptCanvas) {
      try {
        const before = Math.floor(tracer.samples);
        tracer.renderSample();
        const after = Math.floor(tracer.samples);
        if (after !== before) {
          ptCanvas.style.opacity = String(
            Math.min(1, Math.max(0, (after - 3) / 14)),
          );
          if (after >= samples) mode = "raytraced";
          stats();
        }
        if (after < samples) wake();
      } catch {
        failTrace();
      }
      return;
    }
    if (mode === "raytraced") return;
    if (previous) {
      const t = Math.min(1, (now - fadeStart) / 260);
      for (const f of model.faces) f.fade(Math.max(0, t));
      if (t === 1) {
        previous.dispose();
        previous = undefined;
      }
    }
    if (firstFrame) {
      firstFrame = false;
      if (clock.mode === "intro" || clock.mode === "card") {
        wake();
        return;
      }
    }
    const wasRunning = clock.running;
    clock.advance(now);
    if (clock.mode !== "still") animateCamera();
    else if (wasRunning) pose();
    notifyMotion();
    // Perspective panning in OrbitControls uses the unzoomed field of view.
    if (controls.enablePan) controls.panSpeed = 1 / camera.zoom;
    const moving = clock.mode === "still" && controls.update();
    if (moving) cancelTrace();
    if (clock.running || dragging || moving) governor(now);
    else last = 0;
    render();
    if (clock.running || dragging || moving || previous) wake();
    else {
      if (dpr !== maxDpr) wakeRestore();
      settleTrace();
    }
  }
  function wakeRestore() {
    // Restore a crisp still without starting an idle animation loop.
    dpr = maxDpr;
    renderer.setPixelRatio(dpr);
    render();
    stats();
  }
  function stopMotion(reset: boolean) {
    if (clock.mode === "still") return;
    clock.command("exit");
    if (reset) pose();
    notifyMotion();
  }
  function interact() {
    cancelTrace();
    // Leave the current camera and its off-center target in place. The
    // user's first drag must start on the exact frame they touched.
    stopMotion(false);
    wake();
  }
  function touch() {
    if (clock.mode !== "still") interact();
  }
  function preferenceChanged() {
    reduced = motionPreference.matches;
    controls.enableDamping = !reduced;
    if (reduced) {
      cancelTrace();
      if (clock.cinematic) clock.command("pause");
      else stopMotion(false);
      notifyMotion();
    }
    wake();
  }
  controls.addEventListener("start", () => {
    dragging = true;
    interact();
  });
  controls.addEventListener("end", () => {
    dragging = false;
    wake();
  });
  controls.addEventListener("change", wake);
  const ro = new ResizeObserver(resize);
  const io =
    typeof IntersectionObserver === "undefined"
      ? null
      : new IntersectionObserver((entries) => {
          visible = entries.some((e) => e.isIntersecting);
          visibility();
        });
  function visibility() {
    clock.suspend();
    if (paused || !visible || document.hidden) {
      cancelTrace();
      cancelAnimationFrame(frame);
      frame = 0;
    } else wake();
  }
  // The optional progressive overlay owns a second context. Losing it
  // should leave the interactive surface and the current camera intact.
  ptCanvas?.addEventListener("webglcontextlost", failTrace);
  document.addEventListener("visibilitychange", visibility);
  motionPreference.addEventListener("change", preferenceChanged);
  canvas.addEventListener("pointerdown", touch, true);
  canvas.addEventListener("wheel", touch, { capture: true, passive: true });
  ro.observe(canvas);
  io?.observe(canvas);
  resize();
  render();
  stats();
  return {
    pause(value) {
      paused = value;
      visibility();
    },
    interrupt() {
      cancelTrace();
      stopMotion(true);
      wake();
    },
    updateSpec(next) {
      if (next === spec) return;
      cancelTrace();
      stopMotion(true);
      previous?.dispose();
      previous = undefined;
      const reset =
        spec.w !== next.w ||
        spec.h !== next.h ||
        spec.outline.length !== next.outline.length;
      const morph =
        !reduced &&
        !reset &&
        (spec.mask !== next.mask || spec.finish !== next.finish);
      const old = model;
      model = boardModel(next, card, morph ? old.faces : undefined);
      polarize(old.faces[0].polarizer.value);
      mount.remove(old.group);
      mount.add(model.group);
      if (morph) {
        previous = old;
        fadeStart = performance.now();
      } else old.dispose();
      spec = next;
      if (reset) {
        scene.remove(shadow.mesh);
        shadow.dispose();
        shadow = contactShadow(next);
        scene.add(shadow.mesh);
        pose();
      }
      sceneDirty = true;
      wake();
    },
    cinematic(command) {
      if (card) return;
      cancelTrace();
      if (command === "exit") stopMotion(true);
      else {
        if (!clock.cinematic || command === "intro") pose();
        clock.command(command);
        notifyMotion(true);
      }
      wake();
    },
    resetView(view) {
      interact();
      pose(view);
      wake();
    },
    zoom(factor) {
      interact();
      camera.position.sub(controls.target);
      camera.position
        .setLength(
          THREE.MathUtils.clamp(
            camera.position.length() / factor,
            controls.minDistance,
            controls.maxDistance,
          ),
        )
        .add(controls.target);
      controls.update();
      wake();
    },
    async captureStudioPng({
      width = 2400,
      height = 1500,
      includeWordmark = true,
      transparent = false,
      reset = false,
    } = {}) {
      const out = document.createElement("canvas");
      out.width = width;
      out.height = height;
      const ctx = out.getContext("2d");
      if (!ctx) return null;
      cancelTrace();
      const oldCamera = camera.clone(),
        rotation = mount.rotation.clone();
      const oldDamping = controls.enableDamping;
      const target = controls.target.clone();
      const environment = scene.environmentRotation.clone();
      const oldIntensity = scene.environmentIntensity;
      const oldPolarizer = model.faces[0].polarizer.value;
      const oldHome = homeZoom,
        oldFit = fitAspect;
      const minDistance = controls.minDistance,
        maxDistance = controls.maxDistance;
      try {
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        if (reset) pose();
        else {
          camera.zoom *= Math.min(1, camera.aspect / oldCamera.aspect);
          camera.updateProjectionMatrix();
        }
        for (const f of model.faces) f.fade(1);
        render();
        if (!transparent) {
          const grad = ctx.createLinearGradient(0, 0, width, height);
          grad.addColorStop(0, "#eff8ee");
          grad.addColorStop(1, "#dcece3");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(canvas, 0, 0, width, height);
        if (includeWordmark) {
          const pad = width * 0.04;
          ctx.fillStyle = "#143b2e";
          ctx.font = "600 " + width * 0.021 + "px Switzer, sans-serif";
          ctx.fillText("ShipAtoms", pad, height - pad * 0.76);
          ctx.textAlign = "right";
          ctx.font = "500 " + width * 0.012 + "px monospace";
          ctx.fillText(
            spec.w +
              " x " +
              spec.h +
              " x " +
              spec.thickness +
              " mm   /   " +
              spec.mask +
              "   /   " +
              spec.finish,
            width - pad,
            height - pad * 0.76,
          );
        }
      } finally {
        camera.copy(oldCamera);
        mount.rotation.copy(rotation);
        controls.target.copy(target);
        controls.minDistance = minDistance;
        controls.maxDistance = maxDistance;
        scene.environmentRotation.copy(environment);
        scene.environmentIntensity = oldIntensity;
        polarize(oldPolarizer);
        homeZoom = oldHome;
        fitAspect = oldFit;
        controls.enableDamping = oldDamping;
        renderer.setPixelRatio(dpr);
        renderer.setSize(w, h, false);
        render();
        wake();
      }
      return new Promise((resolve) => out.toBlob(resolve, "image/png"));
    },
    dispose() {
      disposed = true;
      cancelTrace();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", visibility);
      motionPreference.removeEventListener("change", preferenceChanged);
      canvas.removeEventListener("pointerdown", touch, true);
      canvas.removeEventListener("wheel", touch, true);
      ptCanvas?.removeEventListener("webglcontextlost", failTrace);
      ro.disconnect();
      io?.disconnect();
      // Passive cards never connect OrbitControls to a DOM node.
      if (controls.domElement) controls.dispose();
      releaseTracer();
      previous?.dispose();
      model.dispose();
      shadow.dispose();
      hdr.dispose();
      tent?.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (card && !canvas.isConnected) renderer.forceContextLoss();
    },
  };
}
