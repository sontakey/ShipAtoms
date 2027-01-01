"use client";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { PcbBoardSpec, PcbViewerHandle, PcbStats } from "@/lib/pcbBoard3D";

export type PcbBoard3DHandle = Pick<
  PcbViewerHandle,
  "captureStudioPng" | "resetView" | "zoom" | "setAutoTilt" | "interrupt"
> & { retry: () => void };
type Props = {
  spec: PcbBoardSpec | null;
  mode?: "interactive" | "card";
  posterSrc?: string;
  posterSrcSet?: string;
  posterAlt: string;
  fallback?: ReactNode;
  enableRayTracing?: boolean;
  onReady?: (ready: boolean) => void;
  onFailure?: (failed: boolean) => void;
  onInteraction?: () => void;
  onStats?: (stats: PcbStats) => void;
  active?: boolean;
  paused?: boolean;
};

// A grid shares no render loops with the main stage. Only the pointed-at or
// focused tile owns a context, and returning to the poster releases its maps.
const PcbBoard3D = forwardRef<PcbBoard3DHandle, Props>(function PcbBoard3D(
  {
    spec,
    mode = "interactive",
    posterSrc,
    posterSrcSet,
    posterAlt,
    fallback,
    enableRayTracing = true,
    onReady,
    onFailure,
    onInteraction,
    onStats,
    active = false,
    paused = false,
  },
  ref,
) {
  const root = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null),
    viewer = useRef<PcbViewerHandle | null>(null);
  const current = useRef({ spec, onInteraction, onReady, onStats, paused });
  current.current = { spec, onInteraction, onReady, onStats, paused };
  const pending = useRef<((v: PcbViewerHandle) => void) | null>(null);
  function control(action: (v: PcbViewerHandle) => void) {
    if (viewer.current) action(viewer.current);
    else {
      pending.current = action;
      setIntent(true);
    }
  }
  const [near, setNear] = useState(false),
    [intent, setIntent] = useState(false);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false);
  const card = mode === "card";
  useEffect(() => {
    onFailure?.(failed);
  }, [onFailure, failed]);
  useImperativeHandle(
    ref,
    () => ({
      retry: () => {
        setIntent(true);
        setFailed(false);
      },
      interrupt: () => viewer.current?.interrupt(),
      captureStudioPng: (opts) =>
        viewer.current?.captureStudioPng(opts) ?? Promise.resolve(null),
      resetView: (view) => control((v) => v.resetView(view)),
      setAutoTilt: (on) => control((v) => v.setAutoTilt(on)),
      zoom: (amount) => control((v) => v.zoom(amount)),
    }),
    [],
  );
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.some((e) => e.isIntersecting)),
      { rootMargin: "120px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (paused || card || !near || intent || active) return;
    const c = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (c?.saveData || c?.effectiveType?.includes("2g")) return;
    // On a touch screen the WebGL startup cost can block the first scroll.
    // Public posters need no canvas until a tap, edit or camera command.
    if (posterSrc && matchMedia("(pointer:coarse)").matches) return;
    // Leave the first paint and font loads to the poster. A pointer or
    // keyboard gesture always takes precedence over the idle promotion.
    const timer = setTimeout(() => setIntent(true), 650);
    return () => clearTimeout(timer);
  }, [near, card, intent, active, posterSrc, paused]);
  const load = !!spec && !failed && (card ? near && active : intent || active);
  useEffect(() => {
    if (!load || !canvas.current) return;
    let cancelled = false;
    const el = canvas.current;
    function fail() {
      if (!cancelled) setFailed(true);
    }
    el.addEventListener("webglcontextlost", fail);
    import("@/lib/pcbBoard3D")
      .then(({ createPcbViewer }) => {
        if (cancelled || !current.current.spec) return;
        const handle = createPcbViewer({
          canvas: el,
          ptCanvas: overlay.current,
          spec: current.current.spec,
          card,
          autoTilt: card,
          enableRayTracing: !card && enableRayTracing,
          onInteraction: () => current.current.onInteraction?.(),
          onStats: (stats) => {
            const node = root.current;
            if (!node || cancelled) return;
            Object.assign(node.dataset, {
              mode: stats.mode,
              fps: String(stats.fps),
              dpr: String(stats.dpr),
              samples: String(stats.samples),
            });
            current.current.onStats?.(stats);
          },
        });
        viewer.current = handle;
        if (current.current.paused) handle.pause(true);
        pending.current?.(handle);
        pending.current = null;
        setReady(true);
        current.current.onReady?.(true);
      })
      .catch(fail);
    return () => {
      cancelled = true;
      el.removeEventListener("webglcontextlost", fail);
      viewer.current?.dispose();
      viewer.current = null;
      setReady(false);
      current.current.onReady?.(false);
    };
  }, [load, card, enableRayTracing]);
  useEffect(() => {
    viewer.current?.pause(paused);
  }, [paused]);
  useEffect(() => {
    if (spec && viewer.current) {
      try {
        viewer.current.updateSpec(spec);
      } catch {
        setFailed(true);
      }
    }
  }, [spec]);
  return (
    <div
      className={"pcb3dRoot" + (card ? " pcb3dCard" : "")}
      ref={root}
      data-ready={ready ? "1" : "0"}
      data-failed={failed ? "1" : "0"}
      onPointerEnter={() => {
        if (!card) setIntent(true);
      }}
      onPointerDown={() => {
        if (!card) setIntent(true);
      }}
      onFocus={(e) => {
        if (!card && e.target === e.currentTarget) setIntent(true);
      }}
    >
      {!ready &&
        (!failed || card) &&
        (posterSrc ? (
          <img
            className="pcbPoster"
            src={posterSrc}
            srcSet={posterSrcSet}
            sizes={
              posterSrcSet
                ? "(max-width: 525px) 212px, (max-width: 850px) 70vw, 60vw"
                : undefined
            }
            alt={posterAlt}
            decoding="async"
            fetchPriority={card ? "low" : "high"}
            loading={card ? "lazy" : "eager"}
          />
        ) : (
          fallback
        ))}
      {failed && !card && (
        <>
          {fallback}
          {!onFailure && (
            <div className="pcbFallback">
              <span>2D preview · 3D unavailable</span>
              <button type="button" onClick={() => setFailed(false)}>
                Retry
              </button>
            </div>
          )}
        </>
      )}
      {load && !ready && !card && (
        <span className="pcbStarting" role="status">
          Opening 3D...
        </span>
      )}
      {load && (
        <div className="pcbView" style={{ opacity: ready ? 1 : 0 }}>
          <canvas
            ref={canvas}
            aria-label={
              card
                ? undefined
                : "Interactive circuit board. Drag to orbit, scroll or pinch to zoom."
            }
          />
          {!card && (
            <canvas className="pcbTrace" ref={overlay} aria-hidden="true" />
          )}
        </div>
      )}
      {!card && !ready && !failed && !intent && (
        <button
          className="pcbLoad"
          onClick={() => setIntent(true)}
          type="button"
          aria-label="Activate interactive 3D preview"
        />
      )}
    </div>
  );
});
export default PcbBoard3D;
