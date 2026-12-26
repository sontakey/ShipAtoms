import { glyphs, width, height } from "./glyphs.mjs";
import type { Frame } from "./renderer";
import { sculpture } from "./sculpture";
export interface Motion {
  mode: number;
  gap: number;
  pause: boolean;
  drag: boolean;
  pitch: number;
  yaw: number;
  step: number;
  draw: () => void;
}
type Model = ReturnType<typeof sculpture>;
const dpr = () => Math.min(1.75, window.devicePixelRatio);
function flat(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const stamp = document.createElement("canvas");
  stamp.width = width;
  stamp.height = height;
  const ink = stamp.getContext("2d")!;
  const pixels = ink.createImageData(width, height);
  pixels.data.set(glyphs());
  ink.putImageData(pixels, 0, 0);
  const mask = ctx.createPattern(stamp, "repeat")!;
  mask.setTransform(new DOMMatrix().scale(dpr()));
  let model: Model;
  return {
    set(m: Model) {
      model = m;
    },
    resize(w: number, h: number) {
      canvas.width = w * dpr();
      canvas.height = h * dpr();
    },
    render(f: Frame) {
      const { dots, colors, layers } = model,
        scale = f.scale * dpr(),
        sa = Math.sin(f.yaw),
        ca = Math.cos(f.yaw),
        sb = Math.sin(f.pitch),
        cb = Math.cos(f.pitch);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#76ff71";

      for (let n = 0; n < layers.length; n++) {
        const i = n * 3,
          bit = f.phase < 0.5;
        const x = bit ? model.lattice[i] : dots[i],
          y = bit ? model.lattice[i + 1] : dots[i + 1] + layers[n] * f.spread,
          z = bit ? model.lattice[i + 2] : dots[i + 2];
        const side = scale * (bit ? 0.074 : 0.04);
        ctx.globalAlpha = Math.min(1, colors[i + 1] * (bit ? 0.2 : 1.15));
        ctx.fillRect(
          canvas.width / 2 + (x * ca + z * sa) * scale,
          canvas.height / 2 - (y * cb - (z * ca - x * sa) * sb) * scale,
          side,
          side,
        );
      }
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = mask;
      ctx.globalAlpha = 1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    },
    dispose() {},
  };
}

type Surface = HTMLCanvasElement & { renderedFrames: number };
type Driver = {
  resize(w: number, h: number): void;
  render(f: Frame, mode: number): void;
  dispose(): void;
};
const surface = () =>
  Object.assign(document.createElement("canvas"), { renderedFrames: 0 });
function record(
  canvas: Surface,
  { instances, draws }: { instances: number; draws: number },
) {
  if (canvas.dataset.instances !== String(instances))
    canvas.dataset.instances = String(instances);
  if (!canvas.dataset.draws) canvas.dataset.draws = String(draws);
  canvas.renderedFrames++;
}
async function threaded(signal: AbortSignal) {
  const canvas = surface();
  const worker = new Worker(new URL("./studio.worker.ts", import.meta.url));
  try {
    const target = canvas.transferControlToOffscreen();
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(Error("GPU startup timeout")),
        12000,
      );
      const done = (err?: unknown) => {
        clearTimeout(timer);
        err ? reject(err) : resolve();
      };
      signal.addEventListener("abort", () => done(Error("Unmounted")), {
        once: true,
      });
      worker.onerror = (e) => {
        e.preventDefault();
        done(e);
      };
      worker.onmessage = ({ data }) => {
        if (data.error) return done(Error(data.error));
        canvas.dataset.renderer = data.backend;
        canvas.dataset.thread = "worker";
        done();
      };
      worker.postMessage({ target, ratio: dpr() }, [target]);
    });
  } catch (error) {
    worker.terminate();
    throw error;
  }
  // Coalesce frames under load. Always deliver the last pointer or resize update.
  let busy = false,
    queued: { frame: Frame; mode: number } | undefined;
  function render(frame: Frame, mode: number) {
    if (busy) {
      queued = { frame, mode };
      return;
    }
    busy = true;
    worker.postMessage({ frame, mode });
  }
  worker.onmessage = ({ data }) => {
    if (data.closed) {
      worker.terminate();
      return;
    }
    record(canvas, data);
    busy = false;
    if (queued) {
      const next = queued;
      queued = undefined;
      render(next.frame, next.mode);
    }
  };
  const driver: Driver = {
    render,
    resize(w, h) {
      worker.postMessage({ w, h });
    },
    dispose() {
      queued = undefined;
      worker.postMessage({ dispose: true });
      setTimeout(() => worker.terminate(), 500);
    },
  };
  return { canvas, driver };
}
async function create(
  signal: AbortSignal,
): Promise<{ canvas: Surface; driver: Driver }> {
  if (
    navigator.gpu &&
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined"
  ) {
    try {
      return await threaded(signal);
    } catch {
      /* Some browsers expose WebGPU on the main thread only. */
    }
  }
  const { initialize, layer } = await import("./renderer");
  for (const forceWebGL of navigator.gpu ? [false, true] : [true]) {
    const canvas = surface();
    if (
      forceWebGL &&
      !canvas.getContext("webgl2", { alpha: true, antialias: false })
    )
      continue;
    try {
      const gpu = await initialize(canvas, forceWebGL, dpr());
      const remote = layer(gpu.driver);
      canvas.dataset.renderer = gpu.backend;
      return {
        canvas,
        driver: {
          resize: remote.resize,
          dispose: remote.dispose,
          render(f, mode) {
            record(canvas, remote.draw(f, mode));
          },
        },
      };
    } catch {
      /* Try another backend on a fresh canvas. */
    }
  }
  const canvas = surface();
  const ctx = flat(canvas);
  let previous = -1;
  canvas.dataset.renderer = "Canvas2D";
  return {
    canvas,
    driver: {
      resize: ctx.resize,
      dispose: ctx.dispose,
      render(f, mode) {
        if (previous !== mode) {
          const model = sculpture(mode);
          ctx.set(model);
          canvas.dataset.instances = String(model.layers.length);
          previous = mode;
        }
        ctx.render(f);
        canvas.renderedFrames++;
      },
    },
  };
}
export async function mount(
  host: HTMLElement,
  s: Motion,
  pipeline: boolean,
  signal: AbortSignal,
) {
  const { canvas, driver } = await create(signal);
  if (signal.aborted) {
    driver.dispose();
    return;
  }
  host.prepend(canvas);
  let visible = false,
    id = 0,
    last = 0,
    angle = 0,
    mode = -1,
    step = 0,
    assembly = 0;
  const f: Frame = {
    w: 1,
    h: 1,
    scale: 1,
    yaw: 0,
    pitch: 0,
    spread: 0,
    phase: 0,
  };

  // Project a feature on each model into the label’s local SVG coordinates.
  const leader = host.querySelector<SVGSVGElement>(".callout svg");
  const path = leader?.querySelector("path"),
    pin = leader?.querySelector("circle");
  const anchors = [
    [3.15, 0, -2.27],
    [3.15, 0, -2.27],
    [2.22, 0, -2.22],
    [2.72, 0, -1.4],
  ];
  function label() {
    if (!path || !pin || f.w < 850) return;
    const [x, y, z] = anchors[mode],
      sa = Math.sin(f.yaw),
      ca = Math.cos(f.yaw);
    const u = Math.round((x * ca + z * sa) * f.scale - 0.26 * f.w);
    const v = Math.round(
      0.2 * f.h -
        32 -
        (y * Math.cos(f.pitch) - (z * ca - x * sa) * Math.sin(f.pitch)) *
          f.scale,
    );
    path.setAttribute("d", "M0 0H" + Math.round(u * 0.42) + "L" + u + " " + v);
    pin.setAttribute("cx", String(u));
    pin.setAttribute("cy", String(v));
  }
  function frame(now: number) {
    id = 0;
    if (!visible || document.visibilityState === "hidden" || signal.aborted)
      return;
    if (mode !== s.mode) {
      mode = s.mode;
      assembly = 0;
    }
    const dt = last ? Math.min(50, now - last) : 16;
    last = now;
    const still = s.pause || s.drag || canvas.dataset.renderer === "Canvas2D";
    if (!still) angle += dt * 0.00027;
    step = still
      ? s.step
      : step +
        Math.sign(s.step - step) * Math.min(Math.abs(s.step - step), dt / 760);
    assembly = still ? 1 : Math.min(1, assembly + dt / 820);
    f.phase = pipeline ? Math.min(step, 1) : assembly;
    f.spread = pipeline ? 1.63 - 1.3 * Math.max(0, step - 1) : s.gap * 0.02;
    f.yaw = s.yaw + Math.sin(angle) * 0.32;
    f.pitch = s.pitch;
    f.scale = Math.min(
      f.w / 10.25,
      f.h /
        ((mode === 2 ? 9.3 : 7.8) +
          Math.max(0, f.spread - 1.2) * 1.85 +
          Math.max(0, Math.abs(s.pitch) - 0.6) * 1.5),
    );
    // Keep the caption and drag hint clear even at maximum stack separation.
    if (f.w < 850) {
      const vertical =
        mode === 2 ? 1.28 : mode === 3 ? 1.37 : mode === 1 ? 0.78 : 0.83;
      const radial = mode === 2 ? 3.14 : mode === 3 ? 3.42 : 4.66;
      const extent =
        (vertical + f.spread) * Math.cos(f.pitch) +
        radial * Math.abs(Math.sin(f.pitch)) +
        (mode === 2 ? 0.63 : 0);
      f.scale = Math.min(f.scale, (f.h - 94) / (2 * extent));
    }
    driver.render(f, mode);
    label();

    if (!still) draw();
  }
  function draw() {
    if (
      !id &&
      visible &&
      document.visibilityState !== "hidden" &&
      !signal.aborted
    )
      id = requestAnimationFrame(frame);
  }
  function resume() {
    cancelAnimationFrame(id);
    id = 0;
    last = 0;
    draw();
  }
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    resume();
  });
  const size = new ResizeObserver(() => {
    f.w = Math.max(1, host.clientWidth);
    f.h = Math.max(1, host.clientHeight);
    driver.resize(f.w, f.h);
    draw();
  });
  s.draw = draw;
  visibility.observe(host);
  size.observe(host);
  document.addEventListener("visibilitychange", resume, { signal });
  signal.addEventListener(
    "abort",
    () => {
      visibility.disconnect();
      size.disconnect();
      cancelAnimationFrame(id);
      s.draw = () => {};
      driver.dispose();
      canvas.remove();
    },
    { once: true },
  );
}
