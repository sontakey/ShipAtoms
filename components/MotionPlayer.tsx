"use client";

import { useEffect, useRef, useState } from "react";
import type { FilmUrls } from "@/lib/projectMotion";
import { duration, type Illustration } from "@/lib/motionArt";
import { playhead } from "@/lib/motionPlayback";
import { ActionButton, ActionLink } from "./ShellKit";

type Mode = "inline" | "fullscreen" | "overlay";

export function MotionPlayer({
  media,
  label,
}: {
  media: FilmUrls | Illustration;
  label: string;
}) {
  const [enhanced, setEnhanced] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("inline");
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const timeline = useRef<ReturnType<typeof playhead>>(undefined);
  const full = mode !== "inline";
  const film = "mp4" in media;

  useEffect(() => {
    if (failed) {
      if (document.fullscreenElement === box.current)
        void document.exitFullscreen();
      setMode("inline");
      setEnhanced(false);
      return;
    }
    const el = box.current!.querySelector<HTMLCanvasElement | HTMLVideoElement>(
      "video, canvas",
    )!;
    const controls = playhead(
      el,
      media,
      range.current!,
      clock.current!,
      setPlaying,
      () => setFailed(true),
    );
    timeline.current = controls;
    setEnhanced(!!controls);
    function fullscreen() {
      setMode(
        document.fullscreenElement === box.current ? "fullscreen" : "inline",
      );
    }
    document.addEventListener("fullscreenchange", fullscreen);
    return () => {
      controls?.dispose();
      timeline.current = undefined;
      document.removeEventListener("fullscreenchange", fullscreen);
    };
  }, [media, failed]);

  useEffect(() => {
    // On phones without element fullscreen, keep the same player and clock.
    if (mode !== "overlay") return;
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const siblings: HTMLElement[] = [];
    for (
      let el: HTMLElement | null = box.current;
      el?.parentElement && el !== document.body;
      el = el.parentElement
    ) {
      for (const sibling of el.parentElement.children) {
        if (
          sibling instanceof HTMLElement &&
          sibling !== el &&
          !sibling.inert
        ) {
          sibling.inert = true;
          siblings.push(sibling);
        }
      }
    }
    const button = expand.current;
    button?.focus({ preventScroll: true });
    return () => {
      for (const sibling of siblings) sibling.inert = false;
      document.body.style.overflow = prior;
      button?.focus({ preventScroll: true });
    };
  }, [mode]);

  async function toggleSize() {
    if (mode === "overlay") return setMode("inline");
    if (document.fullscreenElement) return document.exitFullscreen();
    try {
      await box.current!.requestFullscreen();
    } catch {
      setMode("overlay");
    }
  }

  const playLabel = playing ? "Pause animation" : "Play animation";
  const fullLabel = full ? "Exit full screen" : "View full screen";
  return (
    <div
      className="motion-player"
      ref={box}
      data-mode={mode}
      data-ready={enhanced || undefined}
      role={mode === "overlay" ? "dialog" : "group"}
      aria-modal={mode === "overlay" || undefined}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mode === "overlay") setMode("inline");
      }}
    >
      <div
        className="motion-picture"
        onClick={() => enhanced && timeline.current?.toggle()}
      >
        {film ? (
          <>
            <video
              poster={media.poster}
              muted
              playsInline
              loop
              preload="none"
              width={1440}
              height={810}
              aria-label={label}
              aria-describedby="animation-description"
              onError={(event) => {
                if (event.target === event.currentTarget) setFailed(true);
              }}
            />
            <noscript>
              <video
                poster={media.poster}
                muted
                controls
                playsInline
                loop
                preload="none"
                width={1440}
                height={810}
                aria-label={label}
                aria-describedby="animation-description"
              >
                <source src={media.mp4} type="video/mp4" />
                <source src={media.webm} type="video/webm" />
              </video>
            </noscript>
          </>
        ) : (
          <>
            <canvas
              width={960}
              height={540}
              role="img"
              aria-label={label}
              aria-describedby="animation-description"
            />
            {!enhanced && (
              <img
                src={"/motion/illustrations/" + media.subject + ".webp"}
                width={768}
                height={432}
                alt=""
                loading="lazy"
              />
            )}
          </>
        )}
      </div>
      {failed && film ? (
        <ActionLink href={media.mp4}>Open the animation as an MP4</ActionLink>
      ) : (
        <div className="motion-controls">
          <ActionButton
            title={playLabel}
            aria-label={playLabel}
            onClick={() => timeline.current?.toggle()}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="currentColor"
            >
              <path
                d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l15-9z"}
              />
            </svg>
          </ActionButton>
          <input
            ref={range}
            type="range"
            min={0}
            max={duration}
            defaultValue={0}
            step={0.1}
            aria-label="Animation position"
            aria-valuetext={"0 of " + duration + " seconds"}
            onChange={(event) =>
              timeline.current?.seek(event.currentTarget.valueAsNumber)
            }
          />
          <span className="motion-time" aria-hidden="true">
            <span ref={clock}>0:00</span> / 0:0{duration}
          </span>
          <ActionButton
            ref={expand}
            title={fullLabel}
            aria-label={fullLabel}
            onClick={toggleSize}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <path
                d={
                  full
                    ? "M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"
                    : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"
                }
              />
            </svg>
          </ActionButton>
        </div>
      )}
    </div>
  );
}
