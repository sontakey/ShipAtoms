import { glyphs, width, height } from "./glyphs.mjs";
import type { Frame } from "./renderer";
import { sculpture, targets } from "./sculpture";
export interface Motion {
  effect: (x: number, y: number, ripple: boolean) => void;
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
  let parts: Float32Array[];
  return {
    set(hero: boolean) {
      if (hero) {
        parts = targets(14000);
        return parts[0].length / 4;
      }
      model = sculpture(1);
      return model.layers.length;
    },
    resize(w: number, h: number) {
      canvas.width = w * dpr();
      canvas.height = h * dpr();
    },
    render(f: Frame) {
      const scale = f.scale * dpr(),
        sa = Math.sin(f.yaw),
        ca = Math.cos(f.yaw),
        sb = Math.sin(f.pitch),
        cb = Math.cos(f.pitch);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = f.light ? "#057e57" : "#76ff71";

      if (f.hero) {
        const { weights, x, y, strength, wave } = f.hero;
        const a = weights.findIndex((w) => w > 0),
          b = weights.findLastIndex((w) => w > 0);
        const from = parts[a],
          to = parts[b],
          t = a === b ? 0 : weights[b];
        const side = 0.056 * scale;
        for (let i = 0; i < from.length; i += 4) {
          const X = from[i] * (1 - t) + to[i] * t,
            Y = from[i + 1] * (1 - t) + to[i + 1] * t,
            Z = from[i + 2] * (1 - t) + to[i + 2] * t;
          let u = X * ca + Z * sa,
            v = Y * cb - (Z * ca - X * sa) * sb;
          if (strength) {
            const d = Math.hypot(u - x, v - y);
            const kick =
              (strength * Math.max(0, 1 - Math.abs(d - wave) / 1.15)) /
              (d + 0.14);
            u += (u - x) * kick;
            v += (v - y) * kick;
          }
          ctx.globalAlpha = Math.min(
            1,
            (from[i + 3] * (1 - t) + to[i + 3] * t) * 0.35,
          );
          ctx.fillRect(
            canvas.width / 2 + u * scale,
            canvas.height / 2 - v * scale,
            side,
            side,
          );
        }
      } else {
        const { dots, colors, layers } = model;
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
      }
      if (f.light) return;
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
      !canvas.getContext("webgl2", { alpha: true, antialias: true })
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
          canvas.dataset.instances = String(ctx.set(!!f.hero));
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
    step = 0,
    elapsed = 0,
    impactAge = Infinity,
    ripple = false;
  const f: Frame = {
    w: 1,
    h: 1,
    scale: 1,
    yaw: 0,
    pitch: 0,
    spread: 0,
    phase: 0,
  };
  if (!pipeline) {
    f.hero = { weights: [1, 0, 0, 0], x: 0, y: 0, strength: 0, wave: 0 };
    s.effect = (x, y, tap) => {
      const hero = f.hero!;
      if (!tap && ripple && impactAge < 650) return;
      hero.x = (x - f.w / 2) / f.scale;
      hero.y = (f.h / 2 - y) / f.scale;
      ripple = tap;
      impactAge = 0;
      if (!id) last = 0;
      draw();
    };
  }
  function frame(now: number) {
    id = 0;
    if (!visible || document.visibilityState === "hidden" || signal.aborted)
      return;
    f.light = document.documentElement.dataset.theme === "light";
    const fallback = canvas.dataset.renderer === "Canvas2D";
    if (fallback && f.hero && last && now - last < 40) {
      draw();
      return;
    }
    const dt = last ? Math.min(80, now - last) : 16;
    last = now;
    const still = s.pause || s.drag || (pipeline && fallback);
    if (!still) angle += dt * 0.00027;
    f.yaw = s.yaw + Math.sin(angle) * 0.32;
    f.pitch = s.pitch - (f.light && f.hero ? 0.095 : 0);
    if (f.hero) {
      if (!still) elapsed = (elapsed + dt) % 20000;
      // Hold for three seconds, then ease for two, including fab back to PCB.
      const index = Math.floor(elapsed / 5000);
      const t = Math.max(0, ((elapsed % 5000) - 3000) / 2000);
      const blend = t * t * (3 - 2 * t);
      const h = f.hero;
      h.weights.fill(0);
      h.weights[index] = 1 - blend;
      h.weights[(index + 1) % 4] = blend;
      f.scale = Math.min(
        f.w / 9.8,
        f.h /
          (8.45 +
            0.85 * h.weights[2] +
            Math.max(0, Math.abs(f.pitch) - 0.55) * 1.7),
      );
      const duration = ripple ? 900 : 540;
      const age = Math.min(1, impactAge / duration);
      h.wave = ripple ? age * 8 : 0;
      h.strength =
        (s.pause ? 0.18 : 0.92) *
        (1 - age) ** 2 *
        (ripple ? 1 : Math.cos(age * 7));
      impactAge += dt;
      driver.render(f, 0);
      if (!still || age < 1) draw();
      return;
    }
    step = still
      ? s.step
      : step +
        Math.sign(s.step - step) * Math.min(Math.abs(s.step - step), dt / 330);
    f.progress = step;
    f.phase = Math.min(step, 1);
    f.spread = 1.63 - 1.3 * Math.max(0, step - 1);
    f.scale = Math.min(
      f.w / 10.25,
      f.h /
        (7.8 +
          Math.max(0, f.spread - 1.2) * 1.85 +
          Math.max(0, Math.abs(s.pitch) - 0.6) * 1.5),
    );
    if (f.w < 850) {
      const extent =
        (0.78 + f.spread) * Math.cos(f.pitch) +
        4.66 * Math.abs(Math.sin(f.pitch));
      f.scale = Math.min(f.scale, (f.h - 94) / (2 * extent));
    }
    driver.render(f, 1);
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
  const theme = new MutationObserver(draw);
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  visibility.observe(host);
  size.observe(host);
  document.addEventListener("visibilitychange", resume, { signal });
  signal.addEventListener(
    "abort",
    () => {
      theme.disconnect();
      visibility.disconnect();
      size.disconnect();
      cancelAnimationFrame(id);
      s.draw = s.effect = () => {};
      driver.dispose();
      canvas.remove();
    },
    { once: true },
  );
}
