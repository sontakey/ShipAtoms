import { drawFrame, duration, type Illustration } from "./motionArt";
import type { FilmUrls } from "./projectMotion";

type Connection = EventTarget & { saveData?: boolean };

// The video element owns its clock. Only procedural scenes need animation
// frames. Keep the user's pause independent from viewport and tab visibility.
export function playhead(
  element: HTMLCanvasElement | HTMLVideoElement,
  media: Illustration | FilmUrls,
  change: (playing: boolean) => void,
  unavailable: () => void,
) {
  const video = element instanceof HTMLVideoElement ? element : null;
  const canvas = element instanceof HTMLCanvasElement ? element : null;
  const ctx = canvas?.getContext("2d", { alpha: false });
  if (canvas && !ctx) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connection = (navigator as Navigator & { connection?: Connection })
    .connection;
  const style = getComputedStyle(element);
  const fonts = {
    sans: style.fontFamily,
    mono: style.getPropertyValue("--mono"),
    width: element.clientWidth,
  };
  let visible = false,
    running = false,
    closed = false;
  let manual: boolean | undefined;
  let seconds = 0,
    lastTick = 0,
    raf = 0,
    attempt = 0;
  let plate: HTMLImageElement | undefined;
  const events = new AbortController();
  const { signal } = events;

  // No video URL reaches the browser's media loader until motion is wanted.
  // A second <source> recovers from an unavailable first codec.
  function prepare() {
    if (!video || !("mp4" in media) || video.childElementCount) return;
    // Metadata is enough to start; playback streams the rest on demand.
    video.preload = "metadata";
    for (const codec of ["mp4", "webm"] as const) {
      if (!media[codec]) continue;
      const source = document.createElement("source");
      source.type =
        codec === "mp4"
          ? 'video/mp4; codecs="avc1.640028"'
          : 'video/webm; codecs="vp9"';
      source.src = media[codec];
      if (codec === "webm")
        source.addEventListener("error", unavailable, { signal });
      video.append(source);
    }
    video.load();
  }

  function paint() {
    if (
      !closed &&
      ctx &&
      plate?.complete &&
      plate.naturalWidth &&
      "subject" in media
    )
      drawFrame(ctx, media, seconds, fonts, plate);
  }
  function tick(now: number) {
    if (!running || closed) return;
    raf = requestAnimationFrame(tick);
    if (now - lastTick < 1000 / 30 - 1) return;
    seconds = (seconds + (now - lastTick) / 1000) % duration;
    lastTick = now;
    paint();
  }
  function loadPlate(url: string) {
    const image = new Image();
    image.addEventListener(
      "load",
      () => {
        sync();
        if (!running) paint();
      },
      { signal },
    );
    image.addEventListener("error", unavailable, { signal });
    image.src = url;
    return image;
  }
  function sync() {
    const auto = !motion.matches && !connection?.saveData;
    const play = (manual ?? auto) && visible && !document.hidden && !closed;
    if (running === play) return;
    if (play && canvas && "subject" in media) {
      // Keep the server poster in place until the first scene can be drawn.
      plate ??= loadPlate(media.backdrop);
      if (!plate.complete || !plate.naturalWidth) return;
      paint();
    }
    running = play;
    const version = ++attempt;
    if (!closed) change(play);
    if (video) video.autoplay = play;
    if (!play) {
      cancelAnimationFrame(raf);
      video?.pause();
    } else if (video) {
      video.muted = true;
      prepare();
      video.play().catch(() => {
        if (version !== attempt || closed) return;
        manual = false;
        sync();
      });
    } else {
      lastTick = performance.now();
      raf = requestAnimationFrame(tick);
    }
  }
  function preferences() {
    if (manual && (motion.matches || connection?.saveData)) manual = undefined;
    sync();
  }
  function resize() {
    if (!canvas || closed) return;
    fonts.width = canvas.clientWidth;
    const density = Math.max(1.5, Math.min(2, devicePixelRatio));
    const width = Math.min(
      1920,
      Math.max(640, Math.round(fonts.width * density)),
    );
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round((width * 9) / 16);
    }
    paint();
  }
  // Lead media can peek into the first viewport on phones. Keep the
  // poster alone until enough of the scene is visible to start playback.
  const view = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
      sync();
    },
    { threshold: [0, 0.4] },
  );
  view.observe(element);
  const sizes = new ResizeObserver(resize);
  if (canvas) {
    // The offline gallery embeds each set. Draw a still there even with
    // reduced motion, without preloading any external image on the site.
    if ("backdrop" in media && media.backdrop.startsWith("data:"))
      plate = loadPlate(media.backdrop);
    sizes.observe(canvas);
    resize();
    document.fonts.ready.then(paint);
  }
  video?.addEventListener("error", unavailable, { signal });
  motion.addEventListener("change", preferences, { signal });
  connection?.addEventListener?.("change", preferences, { signal });
  document.addEventListener("visibilitychange", sync, { signal });
  return {
    toggle() {
      manual = !running;
      sync();
    },
    dispose() {
      closed = true;
      sync();
      events.abort();
      sizes.disconnect();
      view.disconnect();
      if (video && video.childElementCount) {
        video.replaceChildren();
        video.removeAttribute("src");
        video.load();
      }
    },
  };
}
