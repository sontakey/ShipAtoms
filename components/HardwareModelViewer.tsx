"use client";
import { Download } from "@/components/Download";
import { thumbnailProps } from "@/lib/thumbnails";
import { useRef, useState, useEffect } from "react";
import { hardwareModel } from "@/lib/hardwareModels";
import "./hardware.css";
export default function HardwareModelViewer({
  slug,
  compact = false,
  photoCredit,
  display,
}: {
  slug: string;
  compact?: boolean;
  display?: React.RefObject<HTMLCanvasElement | null>;
  photoCredit?: React.ReactNode;
}) {
  const model = hardwareModel(slug);
  const ref = useRef<HTMLCanvasElement>(null);
  const controls = useRef<ReturnType<
    typeof import("@/lib/hardwareViewer").mount
  > | null>(null);
  // Teach from the official photo first. The optional CAD views simplify
  // markings, controls and screen details. The LCD lesson needs a live canvas.
  const [interactive, setInteractive] = useState(!!display || compact);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const canvas = ref.current;
    if (!interactive || !canvas || !model?.assetPath) return;
    let dead = false;
    setReady(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("@/lib/hardwareViewer")
          .then(({ mount }) => {
            if (!dead)
              controls.current = mount(
                canvas,
                model.assetPath!.slice(6),
                () => { if (!dead) setReady(true); },
                display?.current,
              );
          })
          .catch(() => setReady(false));
      },
      { rootMargin: "180px" },
    );
    observer.observe(canvas);
    return () => {
      dead = true;
      observer.disconnect();
      controls.current?.dispose();
      controls.current = null;
    };
  }, [interactive, model, display]);
  if (!model) return null;
  return (
    <div className={"hw-view" + (compact ? " hw-small" : "")}>
      <div className="hw-stage">
        {!ready && (
          <img
            src={"/products/" + slug + ".webp"}
            fetchPriority={compact ? undefined : "high"}
            {...thumbnailProps(
              "/products/" + slug + ".webp",
              "(max-width: 760px) 90vw, 560px",
            )}
            alt={model.name}
          />
        )}
        {interactive && (
          <canvas
            ref={ref}
            tabIndex={ready ? 0 : -1}
            aria-label={model.name + " · Drag or use arrow keys to rotate"}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              const el = e.currentTarget;
              if (el.hasPointerCapture(e.pointerId))
                controls.current?.rotate(
                  -e.movementX * 0.01,
                  e.movementY * 0.01,
                );
              else if (
                e.pointerType === "mouse" &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                controls.current?.hover(
                  (e.clientX - el.getBoundingClientRect().left) /
                    el.clientWidth -
                    0.5,
                );
            }}
            onPointerLeave={() => controls.current?.hover(0)}
            onKeyDown={(e) => {
              const delta: Record<string, [number, number]> = {
                ArrowLeft: [-0.2, 0],
                ArrowRight: [0.2, 0],
                ArrowUp: [0, 0.2],
                ArrowDown: [0, -0.2],
              };
              if (delta[e.key]) {
                e.preventDefault();
                controls.current?.rotate(...delta[e.key]);
              }
            }}
          />
        )}
      </div>
      <div className="hw-tools">
        {ready ? (
          <>
            <a href={model.officialReferenceUrls?.[0]}>
              Simplified CAD · {model.credit} ·{" "}
              {model.license?.includes(" ") ? "Reference model" : model.license}
            </a>
            {!compact && (
              <Download url="/models/showcase/ATTRIBUTION.txt">
                Sources and licenses
              </Download>
            )}
          </>
        ) : (
          (photoCredit ?? "Official product photo")
        )}
        {!display && !compact && (
          <button
            type="button"
            aria-pressed={interactive}
            onClick={() => {
              setReady(false);
              setInteractive(!interactive);
            }}
          >
            {interactive
              ? "Show official photo"
              : "Explore simplified 3D model"}
          </button>
        )}
        {ready && (
          <button type="button" onClick={() => controls.current?.reset()}>
            Reset view
          </button>
        )}
      </div>
    </div>
  );
}
