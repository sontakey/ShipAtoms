import type { surface } from "./heroSurface";
import { beat, devices, period, shot, pieces, poses } from "./construction";
import {
  loose,
  field,
  surfaceVertex,
  surfaceFragment,
  particleVertex,
  particleFragment,
} from "./heroShaders";

function orientation(x: number, y: number, z: number) {
  const cx = Math.cos(x),
    cy = Math.cos(y),
    cz = Math.cos(z);
  const sx = Math.sin(x),
    sy = Math.sin(y),
    sz = Math.sin(z);
  // Column major, Y rotation first so a gentle nod never changes the vertical axis.
  return [
    cz * cy - sz * sx * sy,
    sz * cy + cz * sx * sy,
    -cx * sy,
    -sz * cx,
    cz * cx,
    sx,
    cz * sy + sz * sx * cy,
    sz * sy - cz * sx * cy,
    cx * cy,
  ];
}

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const pipeline = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(pipeline, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(pipeline);
  if (!gl.getProgramParameter(pipeline, gl.LINK_STATUS)) {
    const error = gl
      .getAttachedShaders(pipeline)
      ?.map((s) => gl.getShaderInfoLog(s))
      .join("\n");
    throw Error(
      error || gl.getProgramInfoLog(pipeline) || "Hero shader failed to link",
    );
  }
  const uniforms = Object.fromEntries(
    [
      "scale",
      "origin",
      "rotation",
      "shift",
      "cycle",
      "travel",
      "scatter",
      "cell",
      "dark",
      "model",
      "orbit",
      "blink",
      "unit",
      "count",
    ].map((name) => [name, gl.getUniformLocation(pipeline, name)]),
  );
  return { pipeline, uniforms };
}

type View = {
  x: number;
  y: number;
  radius: number;
  dark: boolean;
  fullBleed?: boolean;
};
export function createStage(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    premultipliedAlpha: true,
  });
  if (!context) throw Error("WebGL2 unavailable");
  const gl = context;
  const body = program(gl, surfaceVertex, surfaceFragment);
  const bits = program(gl, particleVertex, particleFragment);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(
    gl.SRC_ALPHA,
    gl.ONE_MINUS_SRC_ALPHA,
    gl.ONE,
    gl.ONE_MINUS_SRC_ALPHA,
  );
  const objects = new Map<number, ReturnType<typeof upload>>();
  function buffer(values: Float32Array) {
    const id = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, id);
    gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
    return id;
  }
  function upload({
    vertices,
    cloud,
    count,
    cell,
  }: ReturnType<typeof surface>) {
    return { solid: buffer(vertices), points: buffer(cloud), count, cell };
  }
  function add(data: ReturnType<typeof surface>, index: number) {
    if (objects.has(index)) return;
    objects.set(index, upload(data));
    canvas.dataset.loaded = String(objects.size);
  }
  function draw(time: number, view: View, dx = 0, dy = 0, inspect?: number[]) {
    const pose = shot(time);
    const { index, seconds, orbit, turn, scatter, local } = pose;
    const model = objects.get(index)!;
    const [, , pitch, yaw, roll] = poses[index];
    const a = (seconds * Math.PI * 2) / period;
    const drift = local / beat - 0.5;
    const rotation = inspect
      ? orientation(inspect[0], inspect[1], inspect[2])
      : orientation(
          pitch + 0.046 * Math.cos(4 * a) + dy * 0.12,
          yaw + 0.55 * drift + dx * 0.25,
          roll + Math.sin(4 * a) * 0.05,
        );
    const { width, height } = canvas;
    const { x, y } = view;
    const radius =
      view.radius - Math.max(0, view.radius - width * 0.51) * pose.pullback;
    const background = loose + (view.fullBleed ? field : 0);
    const blink = 1 - 0.87 * Math.exp(-(((local - 3.23) / 0.082) ** 2));
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    function use(material: typeof body) {
      gl.useProgram(material.pipeline);
      const u = material.uniforms;
      gl.uniform2f(u.scale, (2 * radius) / width, (2 * radius) / height);
      gl.uniform2f(u.origin, (2 * x) / width - 1, 1 - (2 * y) / height);
      gl.uniformMatrix3fv(u.rotation, false, rotation);
      gl.uniform3f(
        u.shift,
        dx * 0.029,
        0.029 * Math.sin(4 * a) + dy * 0.022,
        0,
      );
      gl.uniform1f(u.cycle, seconds / period);
      gl.uniform1f(u.travel, turn);
      gl.uniform1f(u.scatter, scatter);
      gl.uniform1f(u.cell, model.cell);
      gl.uniform1f(u.dark, view.dark ? 1 : 0);
      gl.uniform1i(u.model, index);
      gl.uniform1i(u.orbit, orbit);
      gl.uniform1f(u.blink, blink);
      gl.uniform1f(u.unit, radius);
      gl.uniform1i(u.count, pieces);
    }
    const surfaceVisible = scatter < 0.7;
    if (surfaceVisible) {
      use(body);
      gl.bindBuffer(gl.ARRAY_BUFFER, model.solid);
      gl.enableVertexAttribArray(0);
      gl.enableVertexAttribArray(1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
      gl.drawArrays(gl.TRIANGLES, 0, model.count);
    }
    use(bits);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.points);
    gl.enableVertexAttribArray(0);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
    if (scatter > 0) gl.drawArrays(gl.POINTS, 0, pieces);
    // Loose motes have no target positions.
    gl.disableVertexAttribArray(0);
    gl.vertexAttrib4f(0, 0, 0, 0, 0);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS, pieces, background);
    gl.depthMask(true);
    return {
      ...pose,
      draws: Number(surfaceVisible) + Number(scatter > 0) + 1,
      vertices:
        (surfaceVisible ? model.count : 0) +
        (scatter > 0 ? pieces : 0) +
        background,
    };
  }
  return {
    add,
    draw,
    has: (index: number) => objects.has(index),
    dispose() {
      for (const { solid, points } of objects.values()) {
        gl.deleteBuffer(solid);
        gl.deleteBuffer(points);
      }
      gl.deleteProgram(body.pipeline);
      gl.deleteProgram(bits.pipeline);
    },
  };
}

// The opening model is small. Preload the remaining surfaces only in view.
export function mount(
  host: HTMLElement,
  signal: AbortSignal,
  report: (index: number) => void,
  fallback: () => void,
  startTime = 0,
) {
  const canvas = Object.assign(document.createElement("canvas"), {
    renderedFrames: 0,
  });
  const stage = createStage(canvas);
  const worker = new Worker(new URL("./hero.worker.ts", import.meta.url));
  const focus = host.querySelector<HTMLElement>(".hero-focus")!;
  const root = document.documentElement;
  let visible = false,
    paused = false,
    frame = 0,
    elapsed = startTime % period,
    last = 0,
    previous = -1;
  let dx = 0,
    dy = 0,
    targetX = 0,
    targetY = 0;
  const view: View = { x: 0, y: 0, radius: 0, dark: false, fullBleed: true };

  function draw() {
    const state = stage.draw(elapsed, view, dx, dy);
    canvas.renderedFrames++;
    if (previous !== state.index) {
      report(state.index);
      previous = state.index;
    }
    if (canvas.dataset.phase !== state.phase) {
      canvas.dataset.phase = state.phase;
      canvas.dataset.vertices = String(state.vertices);
      canvas.dataset.draws = String(state.draws);
    }
  }
  function tick(now: number) {
    const delta = last ? Math.min((now - last) / 1000, 0.09) : 0;
    last = now;
    const follow = 1 - Math.exp(-delta * 4.5);
    dx += (targetX - dx) * follow;
    dy += (targetY - dy) * follow;
    const next = (elapsed + delta) % period;
    // If a download is slow, wait on the complete product. Never morph into
    // a missing buffer or replace one device with a different device label.
    const { index, phase } = shot(next);
    if (phase !== "scatter" || stage.has((index + 1) % devices.length))
      elapsed = next;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!stage.has(0)) return;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2800000 / (w * h)));
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const rect = focus.getBoundingClientRect(),
      area = host.getBoundingClientRect();
    view.x = (rect.left - area.left + rect.width / 2) * ratio;
    view.y = (rect.top - area.top + rect.height / 2) * ratio;
    view.radius = (rect.width * ratio) / 2;
    view.dark = root.dataset.theme === "dark";
    draw();
  }

  let nextModel = 0,
    fetching = false;
  function visibleAndActive() {
    return visible && !signal.aborted && document.visibilityState !== "hidden";
  }
  function preload() {
    if (
      fetching ||
      !visibleAndActive() ||
      (paused && nextModel > 0) ||
      nextModel === devices.length
    )
      return;
    fetching = true;
    worker.postMessage(nextModel);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visibleAndActive() && !paused && stage.has(0))
      frame = requestAnimationFrame(tick);
    preload();
  }
  worker.onerror = fallback;
  worker.onmessage = ({
    data,
  }: MessageEvent<ReturnType<typeof surface> | null>) => {
    if (signal.aborted) return;
    if (!data) return fallback();
    fetching = false;
    stage.add(data, nextModel++);
    if (nextModel === 1) {
      resize();
      sync();
    } else if (nextModel === devices.length) worker.terminate();
    else preload();
  };
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const layout = new ResizeObserver(resize);
  const theme = new MutationObserver(resize);
  const dispose = () => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    layout.disconnect();
    theme.disconnect();
    worker.terminate();
    stage.dispose();
    canvas.remove();
  };
  signal.addEventListener("abort", dispose, { once: true });
  canvas.addEventListener("webglcontextlost", fallback, { signal });
  canvas.dataset.renderer = "WebGL2";
  resize();
  host.append(canvas);
  layout.observe(host);
  layout.observe(focus);
  layout.observe(host.querySelector(".hero-frame")!);
  theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  visibility.observe(host);
  document.addEventListener("visibilitychange", sync, { signal });
  host.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      targetX = (2 * (event.clientX - rect.left)) / rect.width - 1;
      targetY = 1 - (2 * (event.clientY - rect.top)) / rect.height;
    },
    { signal },
  );
  host.addEventListener(
    "pointerleave",
    () => {
      targetX = targetY = 0;
    },
    { signal },
  );
  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
  };
}
