"use client";

import { useEffect, useRef, useState } from "react";
import { ActionButton } from "./ShellKit";
import styles from "./Footer.module.css";

type Connection = EventTarget & { saveData?: boolean };

export default function FooterCast() {
  const film = useRef<HTMLVideoElement>(null);
  const toggle = useRef<() => void>(undefined);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const video = film.current!;
    const root = document.documentElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection })
      .connection;
    const events = new AbortController();
    const { signal } = events;
    let visible = false,
      held = false,
      failed = false;
    let source = "",
      position = 0,
      attempt = 0;
    let webm = !video.canPlayType('video/mp4; codecs="avc1.64001f"');

    function clear() {
      ++attempt;
      video.pause();
      if (video.readyState) position = video.currentTime;
      source = "";
      video.removeAttribute("src");
      video.load();
    }

    function still() {
      failed = true;
      clear();
      setReady(false);
    }

    function sync() {
      if (failed) return;
      if (motion.matches || connection?.saveData) {
        if (source) clear();
        setReady(false);
        return;
      }
      if (!visible || document.hidden) {
        ++attempt;
        video.pause();
        return;
      }
      // Pick one size on entry. Never request a new movie just for a resize.
      const theme = root.dataset.theme === "dark" ? "night" : "day";
      if (theme !== source) {
        // A theme mutation can precede the observer callback after a scroll.
        const { top, bottom } = video.getBoundingClientRect();
        if (top >= innerHeight || bottom <= 0) return;
        if (source) clear();
        setReady(false);
        source = theme;
        const size = video.clientWidth <= 360 ? "-mobile" : "";
        video.muted = true;
        video.preload = held ? "auto" : "metadata";
        video.src =
          "/brand/footer-cast-" + theme + size + (webm ? ".webm" : ".mp4");
      }
      if (held) {
        ++attempt;
        video.pause();
      } else if (video.paused) {
        const version = ++attempt;
        video.play().catch((error) => {
          // Interrupted loads and codec errors are handled separately.
          if (version === attempt && error.name === "NotAllowedError") still();
        });
      }
    }

    toggle.current = () => {
      held = !held;
      setPaused(held);
      sync();
    };
    video.addEventListener(
      "loadedmetadata",
      () => {
        if (position) video.currentTime = position;
      },
      { signal },
    );
    const reveal = () => {
      if (source && !video.seeking && (!video.paused || held)) setReady(true);
    };
    video.addEventListener("playing", reveal, { signal });
    video.addEventListener("seeked", reveal, { signal });
    video.addEventListener("loadeddata", reveal, { signal });
    video.addEventListener(
      "error",
      () => {
        if (!source) return;
        if (webm) return still();
        webm = true;
        clear();
        setReady(false);
        sync();
      },
      { signal },
    );
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.25;
        sync();
      },
      { threshold: [0, 0.25] },
    );
    view.observe(video);
    const theme = new MutationObserver(sync);
    theme.observe(root, { attributeFilter: ["data-theme"] });
    motion.addEventListener("change", sync, { signal });
    connection?.addEventListener?.("change", sync, { signal });
    document.addEventListener("visibilitychange", sync, { signal });
    return () => {
      events.abort();
      view.disconnect();
      theme.disconnect();
      toggle.current = undefined;
      if (source) clear();
    };
  }, []);

  const label = paused ? "Resume footer animation" : "Pause footer animation";
  return (
    <span
      className={styles.cast}
      data-kinetic="cast"
      data-ready={ready || undefined}
    >
      <img
        alt=""
        width="1152"
        height="800"
        src="/brand/footer-cast.webp"
        loading="lazy"
        fetchPriority="low"
      />
      <video
        ref={film}
        width="864"
        height="600"
        preload="none"
        muted
        playsInline
        loop
        disablePictureInPicture
        aria-hidden="true"
      />
      {ready && (
        <ActionButton
          className={styles.pause}
          title={label}
          aria-label={label}
          onClick={() => toggle.current?.()}
        >
          <svg
            viewBox="0 0 20 20"
            width="16"
            height="16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={paused ? "M5 3v14l11-7z" : "M5 4h3v12H5zm7 0h3v12h-3z"} />
          </svg>
        </ActionButton>
      )}
    </span>
  );
}
