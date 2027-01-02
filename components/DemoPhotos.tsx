"use client";
import { useState } from "react";
import type { DemoPhoto } from "@/lib/demos";
import s from "./DemoPhotos.module.css";

export function DemoPhotos({
  photos,
  title,
  reel = false,
}: {
  photos: DemoPhoto[];
  title: string;
  reel?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const photo = photos[index] ?? photos[0];
  const move = (step: number) =>
    setIndex((i) => (i + step + photos.length) % photos.length);
  return (
    <div
      className={reel ? s.photos + " " + s.reel : s.photos}
      role="group"
      aria-roledescription="carousel"
      aria-label={title + " photos"}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          e.stopPropagation();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <picture>
        <source srcSet={photo.webp} type="image/webp" />
        <img
          className={s.image}
          loading={reel ? "eager" : "lazy"}
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
        />
      </picture>
      {photos.length > 1 && (
        <div className={s.controls}>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous photo"
          >
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <span aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <button type="button" onClick={() => move(1)} aria-label="Next photo">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
