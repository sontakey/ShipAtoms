import type { Frame } from "./renderer";
export interface Motion {
  effect: (x: number, y: number, ripple: boolean) => void;
  pause: boolean;
  drag: boolean;
  pitch: number;
  yaw: number;

  draw: () => void;
}

const dpr = () => Math.min(1.75, window.devicePixelRatio);
function flat(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  return {
    resize(w: number, h: number) {
      canvas.width = w * dpr();
      canvas.height = h * dpr();
    },
    render(f: Frame) {
      // The lesson uses its existing stills. Only the hero needs a CPU scene.
      if (!f.hero) return;
      const scale = f.scale * dpr();
      const pitch = Math.sin(f.pitch) || 0.001;
      const height = scale * Math.cos(f.pitch);
      const gap = 2.24 - 0.52 * f.hero.weights[1] + f.hero.strength * 0.22;
      const metal = f.light ? "#e7eeef" : "#79b29b";
      const edge = f.light ? "#829396" : "#315c50";
      const gold = f.light ? "#d4a360" : "#bcaa6c";
      const ink = "#172c2a";
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Project parallel planes in the same orbit as the GPU camera. Stack
      // thin slices for solid sidewalls, reversing the order below the board.
      function plane(y: number) {
        ctx.setTransform(
          scale,
          0,
          0,
          scale * pitch,
          canvas.width / 2,
          canvas.height / 2 - height * y,
        );
        ctx.rotate(-f.yaw);
      }
      function rect(
        x: number,
        z: number,
        w: number,
        h: number,
        color: string,
        r = 0.05,
      ) {
        ctx.beginPath();
        ctx.roundRect(x - w / 2, z - h / 2, w, h, r);
        ctx.fillStyle = color;
        ctx.fill();
      }
      function layer(index: number) {
        const y = index * gap;
        const board = index === 0;
        const w = board ? 7.1 : 7.3,
          h = board ? 5.2 : 5.45;
        const steps = Math.max(1, Math.ceil(height * 0.2));
        for (let i = 0; i <= steps; i++) {
          plane(y + (pitch < 0 ? -1 : 1) * (i / steps - 0.5) * 0.2);
          ctx.beginPath();
          ctx.roundRect(-w / 2, -h / 2, w, h, 0.22);
          if (index === 1) ctx.roundRect(-3, -2.1, 6, 4.2, 0.18);
          ctx.fillStyle = board
            ? i === steps
              ? f.light
                ? "#11865c"
                : "#298c51"
              : "#145139"
            : i === steps
              ? metal
              : edge;
          ctx.fill("evenodd");
        }
        for (const s of [-1, 1]) {
          for (const t of [-1, 1]) {
            rect(s * 3.26, t * 2.33, 0.24, 0.24, gold, 0.12);
            rect(s * 3.26, t * 2.33, 0.13, 0.13, ink, 0.065);
            if (board) rect(s * 2.25, t * 1.52, 0.8, 0.62, ink);
          }
          if (!board) continue;
          for (let i = -10; i <= 10; i++) {
            rect(i * 0.25, s * 2.28, 0.12, 0.12, gold, 0.06);
            rect(i * 0.125, s * 1.54, 0.035, 0.88, "#77b58c");
          }
          for (let i = -7; i <= 7; i++) {
            rect(i * 0.13, s * 1.05, 0.065, 0.38, gold);
            rect(s * 1.05, i * 0.13, 0.38, 0.065, gold);
          }
        }
        if (board) {
          rect(0, 0, 2.1, 2.1, ink, 0.12);
          rect(0, 0, 1.77, 1.77, "#344642");
          rect(0, 0, 0.72, 0.72, edge);
        }
      }
      const front = pitch < 0 ? -1 : 1;
      layer(-front);
      layer(0);
      layer(front);
    },
    dispose() {},
  };
}

type Surface = HTMLCanvasElement & { renderedFrames: number };
type Driver = {
  resize(w: number, h: number): void;
  render(f: Frame): void;
  dispose(): void;
};
const surface = () =>
  Object.assign(document.createElement("canvas"), { renderedFrames: 0 });
function record(
  canvas: Surface,
  { vertices, draws }: { vertices: number; draws: number },
) {
  if (canvas.dataset.vertices !== String(vertices))
    canvas.dataset.vertices = String(vertices);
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
    queued: Frame | undefined;
  function render(frame: Frame) {
    if (busy) {
      queued = frame;
      return;
    }
    busy = true;
    worker.postMessage({ frame });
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
      render(next);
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
          render(f) {
            record(canvas, remote.draw(f));
          },
        },
      };
    } catch {
      /* Try another backend on a fresh canvas. */
    }
  }
  const canvas = surface();
  const ctx = flat(canvas);
  canvas.dataset.renderer = "Canvas2D";
  return {
    canvas,
    driver: {
      resize: ctx.resize,
      dispose: ctx.dispose,
      render(f) {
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
    f.pitch = s.pitch - (f.hero ? 0.095 : 0);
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
      driver.render(f);
      if (!still || age < 1) draw();
      return;
    }
    // Play once in under five seconds. Stop on the assembled object until
    // the reader leaves the section. The complete lesson is always in the DOM.
    elapsed = still ? 4950 : Math.min(4950, elapsed + dt);
    const ramp = (t: number, d: number) =>
      Math.min(1, Math.max(0, (elapsed - t) / d));
    step =
      0.76 * ramp(780, 1300) +
      0.59 * ramp(2080, 1480) +
      0.65 * ramp(3560, 1390);
    f.progress = step;
    f.phase = Math.min(step, 1);
    f.yaw = -0.69 + 0.15 * Math.sin(step * 2.4);
    // Leave room for the moving arch and both halves of the enclosure.
    const wide = Math.min(1, ramp(1370, 600), 1 - ramp(4090, 860));
    f.scale = Math.min(f.w / (9.15 + 1.7 * wide), f.h / (7.95 + 2.85 * wide));
    const index = step < 0.71 ? "0" : step < 1.43 ? "1" : "2";
    if (host.dataset.beat !== index) host.dataset.beat = index;
    driver.render(f);
    if (!still && elapsed < 4950) draw();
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
  const visibility = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting && (!pipeline || e.intersectionRatio >= 0.28);
      if (pipeline && !e.isIntersecting) elapsed = 0;
      resume();
    },
    { threshold: pipeline ? [0, 0.28] : [0] },
  );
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
