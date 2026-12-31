"use client";

import { useEffect, useRef, useState } from "react";
import { devices, shot } from "@/lib/construction";
import { Arrow } from "./Arrow";
import { ActionButton } from "./ShellKit";

type Player = { pause: (value: boolean) => void };
type Display = "poster" | "blocked" | "ready";

type NavigatorHints = Navigator & {
  connection?: EventTarget & { saveData?: boolean };
  deviceMemory?: number;
  gpu?: {
    requestAdapter: () => Promise<{
      info?: { description?: string; vendor?: string; architecture?: string };
      isFallbackAdapter?: boolean;
    } | null>;
  };
};

// Cheap checks first: a wide desktop window with a mouse or trackpad.
function capableViewport() {
  return (
    window.innerWidth >= 1024 &&
    matchMedia("(pointer: fine)").matches &&
    matchMedia("(hover: hover)").matches
  );
}

// Upgrade only on fast desktops with a real GPU. Anything uncertain keeps
// the pre-rendered film, which is cheap everywhere.
async function capableDesktop() {
  if (!capableViewport()) return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData) return false;
  if (document.visibilityState !== "visible") return false;
  if ((nav.hardwareConcurrency ?? 0) < 8) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 8) return false;
  const software = /swiftshader|llvmpipe|softpipe|software|basic render/i;
  try {
    if (nav.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      if (
        adapter &&
        (adapter as GPUAdapter & { isFallbackAdapter?: boolean })
          .isFallbackAdapter
      )
        return false;
      const info = adapter?.info;
      if (
        info &&
        software.test(
          [info.description, info.vendor, info.architecture].join(" "),
        )
      )
        return false;
    }
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(
      debug
        ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !software.test(renderer);
  } catch {
    return false;
  }
}

// The fallback uses the same clock and camera as the shader. Only download
// the encode selected for the current theme and browser.
function film(
  stage: HTMLElement,
  signal: AbortSignal,
  show: (index: number) => void,
  display: (value: Display) => void,
): Player {
  const root = document.documentElement;
  const video = document.createElement("video");
  video.preload = "none";
  video.muted = video.defaultMuted = video.loop = video.playsInline = true;
  video.disablePictureInPicture = true;
  video.className = "hero-film";
  let visible = false,
    stopped = false,
    position = 0,
    triedWebM = false;
  function sync() {
    if (visible && !stopped && !document.hidden) {
      void video.play().catch((error) => {
        // Low power mode can decline autoplay. Leave the first frame and
        // make the next button press start playback. Ignore interrupted loads.
        if (!signal.aborted && error.name === "NotAllowedError" && video.paused)
          display("blocked");
      });
    } else video.pause();
  }
  // Phones and small screens get the 608 px mobile encodes (under about
  // 1 MB). Desktops keep the full-size film.
  // Width, not pointer type: a touchscreen desktop is still a desktop and
  // keeps the crisp full-size film.
  const small = window.innerWidth < 1024;
  function select(webm: boolean) {
    const theme = root.dataset.theme === "dark" ? "night" : "day";
    triedWebM = webm;
    video.src =
      "/hero/" + theme + (small ? "-mobile" : "") + (webm ? ".webm" : ".mp4");
    sync();
  }
  function changeTheme() {
    if (video.readyState) position = video.currentTime;
    select(!video.canPlayType('video/mp4; codecs="avc1.640020"'));
  }
  const theme = new MutationObserver(changeTheme);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(stage);
  theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", sync, { signal });
  video.addEventListener(
    "loadedmetadata",
    () => {
      if (position) video.currentTime = position;
    },
    { signal },
  );
  video.addEventListener(
    "loadeddata",
    () => {
      // Subsequent theme changes should also load a frame while paused.
      video.preload = "auto";
      display("ready");
    },
    { signal },
  );
  video.addEventListener("playing", () => display("ready"), { signal });
  video.addEventListener(
    "timeupdate",
    () => {
      if (!video.readyState) return;
      const { index, pullback } = shot(video.currentTime);
      video.style.setProperty("--pullback", String(pullback));
      show(index);
    },
    { signal },
  );
  video.addEventListener(
    "error",
    () => {
      if (!triedWebM) return select(true);
      display("poster");
      show(0);
    },
    { signal },
  );
  stage.querySelector(".hero-focus")!.append(video);
  changeTheme();
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      theme.disconnect();
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.remove();
    },
    { once: true },
  );
  return {
    pause(value) {
      stopped = value;
      sync();
    },
  };
}

export default function Construction() {
  const host = useRef<HTMLDivElement>(null);
  const player = useRef<Player | undefined>(undefined);
  const [index, show] = useState(0);
  const [display, setDisplay] = useState<Display>("poster");
  const [paused, setPaused] = useState(false);
  const [following, setFollowing] = useState(false);
  const [live, setLive] = useState(false);
  const held = useRef(false);

  useEffect(() => {
    held.current = paused || following;
    player.current?.pause(held.current);
  }, [paused, following]);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean };
      }
    ).connection;
    const stage = host.current!;
    let controller: AbortController | undefined;

    let filmControl: AbortController | undefined;
    let liveControl: AbortController | undefined;
    let idleHandle: number | undefined;
    let fadeTimer = 0;

    function stopFilm() {
      filmControl?.abort();
      filmControl = undefined;
    }
    function stopLive() {
      liveControl?.abort();
      liveControl = undefined;
      stage.closest(".main-view")?.removeAttribute("data-live");
    }

    // Every visitor starts with the pre-rendered theme film. It is the
    // hero until, and unless, a capable desktop upgrades after load.
    function startFilm() {
      stopFilm();
      filmControl = new AbortController();
      setDisplay("poster");
      show(0);
      player.current = film(stage, filmControl.signal, show, (next) => {
        if (next === "blocked") setPaused(true);
        setDisplay(next);
      });
      player.current.pause(held.current);
    }

    async function upgrade() {
      if (!controller || controller.signal.aborted) return;
      if (!(await capableDesktop()) || controller.signal.aborted) return;
      if (document.visibilityState === "hidden") return;
      const view = stage.closest<HTMLElement>(".main-view")!;
      const movie = stage.querySelector<HTMLVideoElement>(".hero-film");
      const startTime = movie?.currentTime ?? 0;
      liveControl = new AbortController();
      const { signal } = liveControl;
      let took = false;
      const stayOnFilm = () => {
        if (signal.aborted) return;
        stopLive();
        setLive(false);
        startFilm();
      };
      try {
        const { mount } = await import("@/lib/heroBricks");
        if (signal.aborted) return;
        const controls = mount(
          stage,
          signal,
          (index) => {
            show(index);
            if (took) return;
            took = true;
            // Crossfade: the canvas fades in over the film, then the film
            // is removed. Both layers are absolutely positioned.
            view.dataset.live = "in";
            setLive(true);
            setDisplay("ready");
            fadeTimer = window.setTimeout(() => {
              if (signal.aborted) return;
              stopFilm();
              view.dataset.live = "on";
            }, 700);
          },
          stayOnFilm,
          movie ? startTime : 0,
        );
        if (signal.aborted || !controls) return;
        player.current = controls;
        controls.pause(held.current);
      } catch {
        stayOnFilm();
      }
    }

    function scheduleUpgrade() {
      const later = () => {
        if (!controller || controller.signal.aborted) return;
        if (liveControl || !capableViewport()) return;
        // Wait for idle time after load so the upgrade never competes
        // with loading or the largest paint.
        idleHandle =
          "requestIdleCallback" in window
            ? window.requestIdleCallback(() => void upgrade(), {
                timeout: 3000,
              })
            : (setTimeout(() => void upgrade(), 1200) as unknown as number);
      };
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true, signal: controller?.signal });
    }

    function reset() {
      controller?.abort();
      if (idleHandle !== undefined) {
        if ("cancelIdleCallback" in window) cancelIdleCallback(idleHandle);
        window.clearTimeout(idleHandle);
      }
      idleHandle = undefined;
      stopFilm();
      stopLive();
      window.clearTimeout(fadeTimer);
      player.current = undefined;
      setLive(false);
      setDisplay("poster");
      show(0);
      if (motion.matches || connection?.saveData) return;
      controller = new AbortController();
      const phone = window.innerWidth < 1024;
      if (!phone) {
        startFilm();
        scheduleUpgrade();
      } else {
        // On phones keep the poster alone through load, then start the
        // small film when the browser is idle.
        const begin = () => {
          if (!controller || controller.signal.aborted || filmControl) return;
          startFilm();
        };
        const idle = () => {
          if ("requestIdleCallback" in window)
            requestIdleCallback(begin, { timeout: 2500 });
          else setTimeout(begin, 1200);
        };
        if (document.readyState === "complete") idle();
        else
          window.addEventListener("load", idle, {
            once: true,
            signal: controller.signal,
          });
      }
    }
    reset();
    motion.addEventListener("change", reset);
    connection?.addEventListener?.("change", reset);
    return () => {
      controller?.abort();
      motion.removeEventListener("change", reset);
      connection?.removeEventListener?.("change", reset);
    };
  }, []);

  const [slug, name] = devices[index];
  const title = paused ? "Resume animation" : "Pause animation";
  return (
    <>
      <div
        className="main-view"
        data-device={slug}
        data-ready={display === "ready"}
      >
        <div className="stage" ref={host} aria-hidden="true">
          <div className="hero-frame">
            <div className="hero-focus">
              <img
                className="buildFallback"
                src="/hero/stackchan.webp"
                srcSet="/hero/stackchan-small.webp 720w, /hero/stackchan.webp 1440w"
                sizes="(max-width: 1023px) 360px, min(139vw, 94vh)"
                fetchPriority="high"
                width="1440"
                height="1440"
                alt=""
              />
            </div>
          </div>
        </div>
      </div>
      <div className="hero-caption">
        <a
          href={
            slug === "pollen-robotics-microduck"
              ? "/microduck"
              : "/products/" + slug
          }
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setFollowing(true);
          }}
          onPointerLeave={(e) => {
            if (!e.currentTarget.matches(":focus-visible")) setFollowing(false);
          }}
          onFocus={(e) =>
            setFollowing(e.currentTarget.matches(":focus-visible"))
          }
          onBlur={() => setFollowing(false)}
        >
          <small>
            0{index + 1} / 0{devices.length}
          </small>
          {name} <Arrow />
        </a>
        {live && display !== "poster" && (
          <ActionButton
            title={title}
            aria-label={title}
            className="hero-pause"
            onClick={() => setPaused(!paused)}
          >
            <svg
              viewBox="0 0 20 20"
              width="18"
              height="18"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                d={paused ? "M5 3v14l11-7z" : "M5 4h3v12H5zm7 0h3v12h-3z"}
              />
            </svg>
          </ActionButton>
        )}
      </div>
    </>
  );
}
