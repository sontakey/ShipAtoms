"use client";
import { useEffect, useRef, useState } from "react";
import type { Demo } from "@/lib/demos";
import s from "./Demos.module.css";

import { flushSync } from "react-dom";

let active: HTMLVideoElement | null = null;

export function DemoCard({ demo: d }: { demo: Demo }) {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<"preview" | "controls" | null>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  function stop() {
    const video = player.current;
    if (video) {
      video.pause();
      if (active === video) active = null;
    }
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

  function play(preview: boolean) {
    if (active && active !== player.current) active.pause();
    flushSync(() => {
      setFailed(false);
      setMode(preview ? "preview" : "controls");
    });
    const video = player.current!;
    active = video;
    video.muted = preview;
    if (!preview) video.focus({ preventScroll: true });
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
      style={{ flexGrow: d.width / d.height }}
      data-x-demo={d.postId}
      data-orientation={d.orientation}
      onPointerEnter={(e) => {
        if (
          !mode &&
          e.pointerType === "mouse" &&
          matchMedia(
            "(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)",
          ).matches
        )
          play(true);
      }}
      onPointerLeave={() => {
        if (mode === "preview") stop();
      }}
    >
      <div
        ref={frame}
        className={s.media}
        style={{ aspectRatio: d.width + "/" + d.height }}
      >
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
            playsInline
            loop={mode === "preview"}
            controls={mode === "controls"}
            data-visible={visible}
            onPlaying={() => setVisible(true)}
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
        {failed && (
          <span role="status" className={s.duration}>
            Unavailable · Watch on X
          </span>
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
          Watch on X
        </a>
      </div>
    </article>
  );
}
