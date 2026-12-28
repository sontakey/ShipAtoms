"use client";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
const Board = lazy(() => import("./BoardDiagram"));
export default function BoardLab() {
  const ref = useRef<HTMLElement>(null);
  const [ready, start] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      start(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          start(true);
          io.disconnect();
        }
      },
      { rootMargin: "480px" },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <section className="shelf" id="pcb-check" ref={ref}>
      <a className="eyebrow" href="/glossary/erc-drc">
        PCB design rules
      </a>
      <h2>Spot the board error</h2>
      <div style={{ minHeight: 380 }}>
        {ready && (
          <Suspense fallback={null}>
            <Board />
          </Suspense>
        )}
      </div>
    </section>
  );
}
