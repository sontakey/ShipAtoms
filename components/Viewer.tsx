"use client";
import { useEffect, useRef, useState } from "react";

export default function Viewer({ pipeline }: { pipeline: true }) {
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
          if (!abort.signal.aborted)
            setStill(!!host.querySelector('canvas[data-renderer="Canvas2D"]'));
        })
        .catch(() => {
          if (!abort.signal.aborted) setStill(true);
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
  return (
    <div className="viewer process-view" data-still={still} aria-hidden="true">
      <div className="stage" ref={ref} />
    </div>
  );
}
