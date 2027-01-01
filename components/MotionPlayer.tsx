"use client";

import { useEffect, useRef, useState } from "react";
import type { FilmUrls } from "@/lib/projectMotion";
import type { Illustration } from "@/lib/motionArt";
import { playhead } from "@/lib/motionPlayback";
import { ActionButton } from "./ShellKit";

export function MotionPlayer({
  media,
  label,
}: {
  media: FilmUrls | Illustration;
  label: string;
}) {
  const player = useRef<ReturnType<typeof playhead>>(undefined);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (failed) return;
    const element = box.current!.querySelector<
      HTMLCanvasElement | HTMLVideoElement
    >("canvas, video")!;
    const controls = playhead(
      element,
      media,
      (active) => {
        setPlaying(active);
        if (active) setStarted(true);
      },
      () => setFailed(true),
    );
    player.current = controls;
    setReady(!!controls);
    return () => {
      controls?.dispose();
      player.current = undefined;
    };
  }, [media, failed]);

  const title = playing ? "Pause animation" : "Play animation";
  const poster =
    "poster" in media
      ? media.poster
      : "/motion/illustrations/" + media.set + ".webp";
  return (
    <div
      className="motion-player"
      ref={box}
      data-ready={(ready && !failed) || undefined}
      role="group"
      aria-label={label}
    >
      <div className="motion-picture">
        {failed ? (
          <img
            src={poster}
            alt={label}
            width={960}
            height={540}
            aria-describedby="animation-description"
          />
        ) : "mp4" in media ? (
          <video
            poster={poster}
            autoPlay
            muted
            playsInline
            loop
            preload="none"
            disablePictureInPicture
            width={1440}
            height={810}
            aria-label={label}
            aria-describedby="animation-description"
          />
        ) : (
          <>
            <canvas
              width={960}
              height={540}
              role="img"
              aria-label={label}
              aria-describedby="animation-description"
            />
            {!started && (
              <img
                src={poster}
                width={768}
                height={432}
                alt=""
                fetchPriority="high"
              />
            )}
          </>
        )}
      </div>
      {ready && !failed && (
        <ActionButton
          className="motion-toggle"
          title={title}
          aria-label={title}
          onClick={() => player.current?.toggle()}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d={playing ? "M5 4h3v12H5zm7 0h3v12h-3z" : "M5 3v14l11-7z"} />
          </svg>
        </ActionButton>
      )}
    </div>
  );
}
