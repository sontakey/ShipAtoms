"use client";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { registerDemo, selectManual } from "./demoAutoplay";
import type { Demo } from "@/lib/demos";
import { DemoPhotos } from "./DemoPhotos";
import s from "./Demos.module.css";

import { flushSync } from "react-dom";

let active: HTMLVideoElement | null = null;

export function DemoCard({ demo: d }: { demo: Demo }) {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"preview" | "controls" | null>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  const automatic = useRef(false);
  const counted = useRef(false);

  useEffect(
    () =>
      d.photos?.length
        ? undefined
        : registerDemo(frame.current!, (start) => {
            if (start) play(true, true);
            else if (automatic.current) stop();
          }),
    [d.photos?.length],
  );

  function stop() {
    const video = player.current;
    if (video) {
      video.pause();
      if (active === video) active = null;
    }
    automatic.current = false;
    setVisible(false);
    setMode(null);
  }

  useEffect(() => {
    if (!mode) return;
    const video = player.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && player.current === video) stop();
    });
    observer.observe(frame.current!);
    return () => {
      observer.disconnect();
      if (!video.isConnected) {
        video.pause();
        if (active === video) active = null;
      }
    };
  }, [mode]);

  function play(preview: boolean, autoplay = false) {
    const continuing =
      !preview && automatic.current && player.current && !player.current.paused;
    if (!preview) selectManual(frame.current!);
    automatic.current = autoplay;
    counted.current = false;
    if (active && active !== player.current) active.pause();
    flushSync(() => {
      setFailed(false);
      setMode(preview ? "preview" : "controls");
    });
    const video = player.current!;
    active = video;
    video.muted = preview;
    if (!preview) {
      video.focus({ preventScroll: true });
      // Promoting a running preview does not dispatch another play event.
      if (continuing) track("video_play", { video_id: d.postId });
    }
    void video.play().catch((error) => {
      if (player.current === video && error.name !== "AbortError") {
        stop();
        setFailed(!preview);
      }
    });
  }

  return (
    <article
      className={s.card}
      data-x-demo={d.postId}
      data-orientation={d.orientation}
      onPointerEnter={(e) => {
        if (
          !d.photos?.length &&
          !mode &&
          e.pointerType === "mouse" &&
          matchMedia(
            "(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)",
          ).matches
        )
          play(true);
      }}
      onPointerLeave={() => {
        if (mode === "preview" && !automatic.current) stop();
      }}
    >
      <div
        ref={frame}
        className={s.media}
        style={{ aspectRatio: d.width + "/" + d.height }}
      >
        {d.photos?.length ? (
          <DemoPhotos photos={d.photos} title={d.title} />
        ) : (
          <>
        <img
          loading="lazy"
          src={d.poster}
          alt=""
          width={d.width}
          height={d.height}
        />
        {mode && (
          <video
            ref={player}
            aria-label={d.title}
            preload="none"
            muted={mode === "preview"}
            playsInline
            loop={mode === "preview"}
            controls={mode === "controls"}
            data-visible={visible}
            onPlaying={() => {
              setVisible(true);
              if (automatic.current && !counted.current) {
                counted.current = true;
                track("video_autoplay", { video_id: d.postId });
              }
            }}
            onPlay={(e) => {
              if (!e.currentTarget.paused && active !== e.currentTarget) {
                active?.pause();
                active = e.currentTarget;
              }
            }}
            onPause={() => {
              if (mode === "preview") stop();
            }}
            onError={(event) => {
              // A failed source can still be followed by a working variant.
              if (
                event.target instanceof HTMLSourceElement &&
                event.target.nextElementSibling
              )
                return;
              stop();
              setFailed(true);
            }}
          >
            {[...new Set([d.videoUrl, d.videoFallbackUrl, d.videoHdUrl])]
              .filter(Boolean)
              .map((url) => (
                <source key={url} src={url} type="video/mp4" />
              ))}
          </video>
        )}
        {mode !== "controls" && (
          <button
            type="button"
            className={s.trigger}
            aria-label={"Play " + d.title}
            onClick={() => play(false)}
          >
            {!visible && !failed && (
              <>
                <svg className={s.play} aria-hidden="true" viewBox="0 0 48 48">
                  <path fill="currentColor" d="M19 14 35 24 19 34Z" />
                </svg>
                <span className={s.duration}>
                  {Math.floor(d.durationSec / 60)}:
                  {String(d.durationSec % 60).padStart(2, "0")}
                </span>
              </>
            )}
          </button>
        )}
        {visible && mode === "preview" && automatic.current && (
          <button
            type="button"
            className={s.sound}
            aria-label={"Unmute " + d.title}
            onClick={() => play(false)}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6" />
            </svg>
          </button>
        )}
        {failed && (
          <span role="status" className={s.duration}>
            Unavailable · Watch on X
          </span>
        )}
          </>
        )}
      </div>
      <div className={s.copy}>
        <h3>{d.title}</h3>
        <p>{d.summary}</p>
        {d.resources.length > 0 && (
          <div className={s.resources}>
            {d.resources.map((r) => (
              <a href={r.href} key={r.href}>
                {r.name}
              </a>
            ))}
          </div>
        )}
      </div>
      <div className={s.credit}>
        <a href={d.creatorUrl} target="_blank" rel="noopener noreferrer">
          {d.creatorName}
          <span className={s.handle}>@{d.creatorHandle}</span>
        </a>

        <a
          className={s.watch}
          href={d.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.847h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932zm-1.29 19.492h2.039L6.486 3.24H4.298z" />
          </svg>
          {d.photos?.length ? "View on X" : "Watch on X"}
        </a>
      </div>
    </article>
  );
}
