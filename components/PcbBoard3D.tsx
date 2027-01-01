"use client";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { masks } from "@/lib/pcb-art-studio/design";
import type {
  PcbBoardSpec,
  PcbStats,
  PcbViewerHandle,
} from "@/lib/pcbBoard3D";

export type PcbBoard3DHandle = {
  captureStudioPng: (opts?: {
    width?: number;
    height?: number;
    includeWordmark?: boolean;
  }) => Promise<Blob | null>;
  resetView: () => void;
};

export type PcbBoard3DProps = {
  spec: PcbBoardSpec | null;
  mode?: "interactive" | "card";
  posterSrc?: string;
  posterAlt?: string;
  fallback?: ReactNode;
  className?: string;
  showControls?: boolean;
  autoTilt?: boolean;
  enableRayTracing?: boolean;
  onMaskChange?: (mask: string) => void;
  onFinishChange?: (finish: string) => void;
  onStats?: (stats: PcbStats) => void;
};

const MASK_SWATCHES = Object.entries(masks) as [string, string][];

const PcbBoard3D = forwardRef<PcbBoard3DHandle, PcbBoard3DProps>(
  function PcbBoard3D(
    {
      spec,
      mode = "interactive",
      posterSrc,
      posterAlt = "3D PCB board preview",
      fallback,
      className = "",
      showControls = false,
      autoTilt: initialAutoTilt = true,
      enableRayTracing = true,
      onMaskChange,
      onFinishChange,
      onStats,
    },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const ptCanvasRef = useRef<HTMLCanvasElement>(null);
    const viewerRef = useRef<PcbViewerHandle | null>(null);
    const latestSpecRef = useRef<PcbBoardSpec | null>(spec);
    latestSpecRef.current = spec;

    const [nearView, setNearView] = useState(false);
    const [engaged, setEngaged] = useState(mode === "interactive");
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    const [autoTilt, setAutoTilt] = useState(initialAutoTilt);
    const [stats, setStats] = useState<PcbStats>({
      fps: 60,
      dpr: 1,
      mode: "pbr",
      samples: 0,
    });

    useImperativeHandle(
      ref,
      () => ({
        async captureStudioPng(opts) {
          if (!viewerRef.current) return null;
          return viewerRef.current.captureStudioPng(opts);
        },
        resetView() {
          viewerRef.current?.resetView();
        },
      }),
      [],
    );

    // Lazy-load Three.js only when near the viewport
    useEffect(() => {
      const el = rootRef.current;
      if (!el) return;
      if (typeof IntersectionObserver === "undefined") {
        setNearView(true);
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setNearView(true);
            io.disconnect();
          }
        },
        { rootMargin: "220px" },
      );
      io.observe(el);
      return () => io.disconnect();
    }, []);

    const shouldLoad = nearView && engaged && !!spec && !failed;

    useEffect(() => {
      if (!shouldLoad || !canvasRef.current || !latestSpecRef.current) return;
      let cancelled = false;

      (async () => {
        try {
          const mod = await import("@/lib/pcbBoard3D");
          if (cancelled || !canvasRef.current || !latestSpecRef.current) return;
          const handle = mod.createPcbViewer({
            canvas: canvasRef.current,
            ptCanvas: ptCanvasRef.current,
            spec: latestSpecRef.current,
            autoTilt,
            enableRayTracing,
            onStats: (next) => {
              setStats(next);
              onStats?.(next);
            },
          });
          viewerRef.current = handle;
          setReady(true);
        } catch {
          if (!cancelled) setFailed(true);
        }
      })();

      return () => {
        cancelled = true;
        viewerRef.current?.dispose();
        viewerRef.current = null;
        setReady(false);
      };
      // Mount once per activation; subsequent spec updates flow through updateSpec()
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shouldLoad]);

    useEffect(() => {
      if (spec && viewerRef.current) {
        viewerRef.current.updateSpec(spec);
      }
    }, [spec]);

    useEffect(() => {
      viewerRef.current?.setAutoTilt(autoTilt);
    }, [autoTilt]);

    const statusLabel =
      stats.mode === "raytraced"
        ? "Ray traced"
        : stats.mode === "raytracing"
          ? "Ray tracing " + stats.samples + " spp"
          : stats.fps + " FPS PBR";

    const activateCard = () => {
      if (mode === "card" && !engaged) setEngaged(true);
    };

    return (
      <div
        ref={rootRef}
        className={"pcb3dRoot " + (mode === "card" ? "pcb3dCard " : "") + className}
        data-ready={ready ? "1" : "0"}
        data-mode={stats.mode}
        data-fps={stats.fps}
        data-dpr={stats.dpr}
        data-samples={stats.samples}
        onMouseEnter={activateCard}
        onFocus={activateCard}
        onClick={activateCard}
      >
        {!ready && (
          <div className="pcb3dPoster">
            {posterSrc ? (
              <img
                src={posterSrc}
                alt={posterAlt}
                loading={mode === "card" ? "lazy" : "eager"}
                decoding="async"
              />
            ) : (
              fallback
            )}
          </div>
        )}

        {failed && (
          <div className="pcb3dFallback">
            {fallback || <p>WebGL unavailable. Showing 2D board preview.</p>}
          </div>
        )}

        {shouldLoad && !failed && (
          <div className="pcb3dViewport" style={{ opacity: ready ? 1 : 0 }}>
            <canvas
              ref={canvasRef}
              className="pcb3dCanvas"
              aria-label="Interactive 3D PCB board. Drag to orbit, pinch or scroll to zoom."
            />
            <canvas
              ref={ptCanvasRef}
              className="pcb3dPtCanvas"
              aria-hidden="true"
            />
          </div>
        )}

        {ready && mode === "interactive" && (
          <div className="pcb3dHud" aria-live="off">
            <span className="pcb3dBadge">{statusLabel}</span>
            <div className="pcb3dHudActions">
              <button
                type="button"
                className="pcb3dChip"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoTilt((v) => !v);
                }}
              >
                {autoTilt ? "Pause spin" : "Auto tilt"}
              </button>
              <button
                type="button"
                className="pcb3dChip"
                onClick={(e) => {
                  e.stopPropagation();
                  viewerRef.current?.resetView();
                }}
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {showControls && spec && (
          <div
            className="pcb3dQuickBar"
            onClick={(e) => e.stopPropagation()}
            aria-label="Quick finish and soldermask controls"
          >
            <div className="pcb3dSwatches" role="group" aria-label="Soldermask color">
              {MASK_SWATCHES.map(([name, hex]) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-label={name + " soldermask"}
                  aria-pressed={spec.mask === name}
                  className="pcb3dSwatch"
                  style={{ background: hex }}
                  onClick={() => onMaskChange?.(name)}
                />
              ))}
            </div>
            <div className="pcb3dFinishGroup" role="group" aria-label="Surface finish">
              {["ENIG Gold", "Lead-free HASL Silver"].map((fin) => (
                <button
                  key={fin}
                  type="button"
                  aria-pressed={spec.finish === fin}
                  className="pcb3dChip"
                  onClick={() => onFinishChange?.(fin)}
                >
                  {fin === "ENIG Gold" ? "ENIG Gold" : "HASL Silver"}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  },
);

export default PcbBoard3D;
