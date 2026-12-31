import { drawFrame, duration, type Illustration } from "./motionArt";
import type { FilmUrls } from "./projectMotion";

type Connection = EventTarget & { saveData?: boolean };

// Keep focus and play intent across scrolling and tab switches. No render loop
// runs offscreen. For a film, the media clock always owns the timeline.
export function playhead(
  element: HTMLCanvasElement | HTMLVideoElement,
  media: Illustration | FilmUrls,
  range: HTMLInputElement,
  clock: HTMLElement,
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
  };
  let visible = false,
    running = false,
    closed = false;
  let manual: boolean | undefined, pendingSeek: number | undefined;
  let seconds = 0,
    lastTick = 0,
    raf = 0,
    attempt = 0;
  let lastTime = "";

  // Some browsers fetch video despite preload="none". Supply sources only
  // when playback or a seek is requested. A failed first codec is recoverable.
  function prepare() {
    if (!video || !("mp4" in media) || video.childElementCount) return;
    video.preload = "auto";
    const mp4 = document.createElement("source");
    mp4.type = 'video/mp4; codecs="avc1.640028"';
    mp4.src = media.mp4;
    const webm = document.createElement("source");
    webm.type = 'video/webm; codecs="vp9"';
    webm.src = media.webm;
    webm.onerror = () => {
      if (!closed) unavailable();
    };
    video.append(mp4, webm);
    video.load();
  }

  function paint() {
    if ("subject" in media && ctx) drawFrame(ctx, media, seconds, fonts);
    const time = seconds.toFixed(1);
    range.style.setProperty("--played", (seconds / duration) * 100 + "%");
    if (time !== lastTime) {
      lastTime = time;
      range.value = time;
      range.setAttribute(
        "aria-valuetext",
        time + " of " + duration + " seconds",
      );
    }
    const label = "0:0" + Math.floor(seconds);
    if (clock.textContent !== label) clock.textContent = label;
  }

  function tick(now: number) {
    if (!running || closed) return;
    raf = requestAnimationFrame(tick);
    // Match the 30 fps studio films. Measure elapsed time rather than counting frames.
    if (now - lastTick < 1000 / 30 - 1) return;
    seconds = video
      ? video.currentTime
      : (seconds + (now - lastTick) / 1000) % duration;
    lastTick = now;
    paint();
  }

  function sync() {
    const autoplay = !motion.matches && !connection?.saveData;
    const play = (manual ?? autoplay) && visible && !document.hidden && !closed;
    if (running === play) return;
    running = play;
    const version = ++attempt;
    if (!closed) change(play);
    if (!play) {
      cancelAnimationFrame(raf);
      video?.pause();
      return;
    }
    if (video) {
      prepare();
      if (video.ended || video.currentTime >= duration) video.currentTime = 0;
      video.muted = true;
      video.play().catch(() => {
        if (attempt !== version || closed) return;
        manual = false;
        sync();
      });
    }
    lastTick = performance.now();
    raf = requestAnimationFrame(tick);
  }

  function seekVideo() {
    if (!video || pendingSeek == null || !video.readyState) return;
    video.currentTime = pendingSeek;
    pendingSeek = undefined;
  }

  function preferences() {
    if (manual && (motion.matches || connection?.saveData)) manual = undefined;
    sync();
  }
  function resize() {
    if (!canvas || closed) return;
    const density = Math.max(1.5, Math.min(2, devicePixelRatio));
    const width = Math.min(
      1920,
      Math.max(640, Math.round(canvas.clientWidth * density)),
    );
    canvas.width = width;
    canvas.height = Math.round((width * 9) / 16);
    paint();
  }
  const view = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.2;
      sync();
    },
    { threshold: [0, 0.2] },
  );
  view.observe(element);
  const sizes = new ResizeObserver(resize);
  if (canvas) {
    sizes.observe(canvas);
    resize();
    document.fonts.ready.then(() => {
      if (!closed) paint();
    });
  }
  video?.addEventListener("loadedmetadata", seekVideo);
  motion.addEventListener("change", preferences);
  connection?.addEventListener?.("change", preferences);
  document.addEventListener("visibilitychange", sync);

  return {
    toggle() {
      manual = !running;
      sync();
    },
    seek(time: number) {
      manual = false;
      sync();
      seconds = time;
      if (video) {
        pendingSeek = time;
        prepare();
        seekVideo();
      }
      paint();
    },
    dispose() {
      closed = true;
      sync();
      sizes.disconnect();
      view.disconnect();
      video?.removeEventListener("loadedmetadata", seekVideo);
      motion.removeEventListener("change", preferences);
      connection?.removeEventListener?.("change", preferences);
      document.removeEventListener("visibilitychange", sync);
    },
  };
}
