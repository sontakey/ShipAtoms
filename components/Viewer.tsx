"use client";
import { useEffect, useRef, useState } from "react";

export default function Viewer({ pipeline = false }: { pipeline?: boolean }) {
  const [still, setStill] = useState(false);
  const [pause, stop] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const state = useRef({
    yaw: -0.68,
    pitch: 0.5,
    drag: false,
    pointer: -1,
    x: 0,
    y: 0,
    down: 0,
    effect: (x: number, y: number, ripple: boolean) => {},
    pause,

    draw: () => {},
  });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function change() {
      stop(motion.matches);
      state.current.pause = motion.matches;
      state.current.draw();
    }
    change();
    motion.addEventListener("change", change);
    const host = ref.current!,
      abort = new AbortController();
    if (!window.IntersectionObserver) {
      setStill(true);
      return () => motion.removeEventListener("change", change);
    }
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      import("@/lib/cloud")
        .then(async ({ mount }) => {
          if (!abort.signal.aborted)
            await mount(host, state.current, pipeline, abort.signal);
          if (pipeline && !abort.signal.aborted)
            setStill(!!host.querySelector('canvas[data-renderer="Canvas2D"]'));
        })
        .catch(() => {
          if (pipeline && !abort.signal.aborted) setStill(true);
        });
    });
    observer.observe(host);
    return () => {
      abort.abort();
      observer.disconnect();
      motion.removeEventListener("change", change);
    };
  }, [pipeline]);
  useEffect(() => {
    state.current.pause = pause;
    state.current.draw();
  }, [pause]);
  const label = "Morphing hardware and atom lattice";
  function orbit(dx: number, dy: number) {
    let s = state.current;
    s.yaw += dx * 0.009;
    s.pitch = Math.min(1.35, Math.max(-1.35, s.pitch + dy * 0.009));
    s.draw();
  }
  if (pipeline)
    return (
      <div
        className="viewer process-view"
        data-still={still}
        aria-hidden="true"
      >
        <div className="stage" ref={ref} />
      </div>
    );
  return (
    <div className="viewer main-view" data-still={still}>
      <div
        className="stage"
        ref={ref}
        tabIndex={still ? -1 : 0}
        role="group"
        aria-label={
          still ? label : label + ". Drag or use arrow keys to orbit."
        }
        onKeyDown={(e) => {
          if (!still && e.key.startsWith("Arrow")) {
            e.preventDefault();
            orbit(
              e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0,
              e.key === "ArrowDown" ? 10 : e.key === "ArrowUp" ? -10 : 0,
            );
          }
        }}
        onPointerDown={(e) => {
          if (still || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(state.current, {
            pointer: e.pointerId,
            drag: false,
            x: e.clientX,
            y: e.clientY,
            down: e.timeStamp,
          });
        }}
        onPointerUp={(e) => {
          const s = state.current;
          if (
            s.pointer === e.pointerId &&
            !s.drag &&
            e.timeStamp - s.down < 450 &&
            Math.hypot(e.clientX - s.x, e.clientY - s.y) < 7
          ) {
            const r = e.currentTarget.getBoundingClientRect();
            s.effect(e.clientX - r.left, e.clientY - r.top, true);
          }
        }}
        onLostPointerCapture={(e) => {
          const s = state.current;
          if (s.pointer !== e.pointerId) return;
          s.pointer = -1;
          s.drag = false;
          s.draw();
        }}
        onPointerMove={(e) => {
          if (still || !e.isPrimary) return;
          const s = state.current;
          if (s.pointer === e.pointerId) {
            const dx = e.clientX - s.x,
              dy = e.clientY - s.y;
            if (!s.drag) {
              if (Math.hypot(dx, dy) < 7) return;
              if (e.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
                s.pointer = -1;
                return;
              }
              s.drag = true;
            }
            orbit(dx, dy);
            s.x = e.clientX;
            s.y = e.clientY;
          } else if (e.pointerType === "touch") return;
          const rect = e.currentTarget.getBoundingClientRect();
          s.effect(e.clientX - rect.left, e.clientY - rect.top, false);
        }}
      />
    </div>
  );
}
