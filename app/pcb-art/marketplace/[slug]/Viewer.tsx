"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ChoiceStrip } from "@/components/ShellKit";
import { originalMovie, originalImage } from "@/lib/pcb-art-studio/originals";
import type { Print } from "@/lib/pcb-art-studio/prints";
import PrintImage from "../PrintImage";

const LiveBoard = dynamic(() => import("../LiveBoard"), {
  ssr: false,
  loading: () => <span className="artStarting">Opening 3D...</span>,
});

export default function Viewer({ work }: { work: Print }) {
  const { item } = work;
  // Render-only releases have a single verified front render.
  const items = item.render
    ? ["Face"]
    : ["Face", "Back", "3D", ...(item.sweep ? ["Light sweep"] : []), "Angle"];
  const [index, select] = useState(0);
  const view = items[index];
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause();
    });
    observer.observe(player);
    const stop = () => {
      if (document.hidden) player.pause();
    };
    document.addEventListener("visibilitychange", stop);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", stop);
    };
  }, [view]);
  return (
    <figure className="artViewer">
      <div
        className="artMat"
        data-view={view}
        data-tone={item.tone}
        data-photo={!!item.sweep || !!item.photoAngle}
      >
        {view === "3D" ? (
          <LiveBoard work={work} />
        ) : view === "Back" || (view === "Face" && !item.archive && !item.render) ? (
          <img
            className="artPrint"
            data-landmark={view === "Back" && !!item.zodiac}
            width={1180}
            height={920}
            src={view === "Back" ? work.back : originalImage(item)}
            decoding="async"
            alt={(view === "Back" ? "Back of " : "Face of ") + item.name}
          />
        ) : view === "Angle" ? (
          <img
            className="artMacro"
            width="1600"
            height="1200"
            src={item.archive ? originalImage(item, "angled") : work.front}
            alt={"Angled detail of " + work.alt}
          />
        ) : view === "Light sweep" && !error ? (
          <video
            controls
            muted
            playsInline
            autoPlay
            preload="none"
            aria-label={item.name + " light sweep"}
            onError={() => setError(true)}
            poster={originalImage(item, "angled")}
            ref={video}
            src={originalMovie(item)}
          />
        ) : (
          <PrintImage work={work} hero eager />
        )}
        {error && view === "Light sweep" && (
          <span className="artStarting" role="status">
            Video unavailable. Showing the render.
          </span>
        )}
      </div>
      <figcaption>
        <span aria-live="polite">
          Fig. {String(index + 1).padStart(2, "0")} {view}
        </span>
        {items.length > 1 && (
        <ChoiceStrip
          label="Board view"
          items={items}
          value={index}
          onChange={(i) => {
            setError(false);
            select(i);
          }}
        />
        )}
      </figcaption>
    </figure>
  );
}
