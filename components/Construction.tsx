"use client";
import { Arrow } from "./Arrow";
import { useEffect, useRef, useState } from "react";
import { devices, phases } from "@/lib/construction";

// The hero plays a pre-rendered loop of the lib/heroBricks.ts animation.
// The recordings are cropped from the 900 CSS px square framing that
// hero-bits.webp uses, so they share the fallback image's placement.
const cycle = 9;
const crop = { left: 68 / 1100, top: 106 / 1100, width: 964 / 1100 };

function phaseAt(seconds: number): [number, keyof typeof phases] {
  const index = Math.floor(seconds / cycle) % devices.length;
  const t = seconds % cycle;
  const phase =
    t < 1.55
      ? "bits"
      : t < 2.65
        ? "pcb"
        : t < 4.65
          ? "assembly"
          : t < 8.1
            ? "hold"
            : "scatter";
  return [index, phase];
}

// Safari plays VP9 but drops its alpha channel, so WebKit gets the H.264
// fallback composited over the light backdrop.
function pickSource(stageWidth: number) {
  const webm = document.createElement("video").canPlayType('video/webm; codecs="vp9"');
  const webkit =
    /apple/i.test(navigator.vendor) && !/crios|fxios|edgios/i.test(navigator.userAgent);
  const size = stageWidth < 770 ? "mobile" : "desktop";
  const alpha = Boolean(webm) && !webkit;
  return `/hero-loop-${size}.${alpha ? "webm" : "mp4"}`;
}

export default function Construction() {
  const host = useRef<HTMLDivElement>(null);
  const [{ index, phase }, show] = useState<{
    index: number;
    phase: keyof typeof phases;
  }>({ index: 0, phase: "bits" });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let controller: AbortController | undefined;
    function sync() {
      controller?.abort();
      setReady(false);
      show({ index: 0, phase: "bits" });
      if (motion.matches || !host.current) return;
      controller = new AbortController();
      const { signal } = controller;
      const stage = host.current;
      const video = document.createElement("video");
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.disablePictureInPicture = true;
      video.setAttribute("aria-hidden", "true");
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.className = "heroLoop";
      let visible = true;
      const play = () => {
        if (signal.aborted) return;
        if (visible && document.visibilityState !== "hidden")
          void video.play().catch(() => {
            /* Autoplay can be deferred by the browser; retry on the next change. */
          });
        else video.pause();
      };
      const report = () => {
        if (signal.aborted) return;
        setReady(true);
        const [index, phase] = phaseAt(video.currentTime);
        show({ index, phase });
      };
      video.addEventListener("playing", report, { signal });
      video.addEventListener("timeupdate", report, { signal });
      type FrameVideo = HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: () => void) => number;
      };
      const framed = video as FrameVideo;
      if (framed.requestVideoFrameCallback) {
        const onFrame = () => {
          if (signal.aborted) return;
          if (!video.paused) report();
          framed.requestVideoFrameCallback?.(onFrame);
        };
        framed.requestVideoFrameCallback(onFrame);
      }
      video.addEventListener(
        "error",
        () => {
          setReady(false);
          video.remove();
        },
        { signal },
      );
      stage.append(video);
      // Load the loop only after the page has loaded and the browser is idle,
      // so the poster and LCP are not competing with the video download.
      let started = false;
      const start = () => {
        if (signal.aborted || started) return;
        started = true;
        video.src = pickSource(stage.clientWidth);
        play();
      };
      const idle = () => {
        if (signal.aborted) return;
        if (typeof window.requestIdleCallback === "function")
          window.requestIdleCallback(start, { timeout: 2500 });
        else window.setTimeout(start, 1200);
      };
      if (document.readyState === "complete") idle();
      else window.addEventListener("load", idle, { once: true, signal });
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (started) play();
      });
      observer.observe(stage);
      document.addEventListener("visibilitychange", play, { signal });
      signal.addEventListener(
        "abort",
        () => {
          observer.disconnect();
          video.pause();
          video.removeAttribute("src");
          video.load();
          video.remove();
        },
        { once: true },
      );
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      controller?.abort();
    };
  }, []);
  const [slug, name, thought] = devices[index];
  return (
    <div
      className="viewer main-view"
      data-device={slug}
      data-phase={phase}
      data-ready={ready}
    >
      <div className="stage" ref={host} aria-hidden="true">
        <div className="glassDisc" />
        <img className="buildFallback" src="/hero-bits.webp" fetchPriority="high" alt="" />
      </div>
      <div className="buildLabel">
        <span>{phases[phase]}</span>
        <a
          href={
            slug === "pollen-robotics-microduck"
              ? "/microduck"
              : "/products/" + slug
          }
        >
          {name} <Arrow />
        </a>
        {phase === "bits" && <small>“{thought}”</small>}
      </div>
    </div>
  );
}
