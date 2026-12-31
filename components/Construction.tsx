"use client";

import { useEffect, useRef, useState } from "react";
import { devices, shot } from "@/lib/construction";
import { Arrow } from "./Arrow";
import { ActionButton } from "./ShellKit";

type Player = { pause: (value: boolean) => void };
type Display = "poster" | "blocked" | "ready";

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
  function select(webm: boolean) {
    const theme = root.dataset.theme === "dark" ? "night" : "day";
    triedWebM = webm;
    video.src = "/hero/" + theme + (webm ? ".webm" : ".mp4");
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

    function reset() {
      controller?.abort();
      player.current = undefined;
      setDisplay("poster");
      show(0);
      if (motion.matches || connection?.saveData) return;
      controller = new AbortController();
      const { signal } = controller;
      function fallback() {
        if (signal.aborted) return;
        controller?.abort();
        controller = new AbortController();
        setDisplay("poster");
        show(0);
        player.current = film(stage, controller.signal, show, (next) => {
          if (next === "blocked") setPaused(true);
          setDisplay(next);
        });
        player.current.pause(held.current);
      }
      void import("@/lib/heroBricks")
        .then(({ mount }) => {
          if (!signal.aborted)
            return mount(
              stage,
              signal,
              (index) => {
                show(index);
                setDisplay("ready");
              },
              fallback,
            );
        })
        .then((controls) => {
          if (signal.aborted || !controls) return;
          player.current = controls;
          controls.pause(held.current);
        })
        .catch(fallback);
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
                sizes="min(139vw, 94vh)"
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
        {display !== "poster" && (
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
