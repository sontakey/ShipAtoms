"use client";
import { useEffect, useRef, useState } from "react";
import Viewer from "./Viewer";
const titles = [
  "Design the circuit",
  "Check the board",
  "Build the first unit",
];
const target = [0, 1, 2];
export default function Pipeline({ steps }: { steps: string[][] }) {
  const [progress, move] = useState(0),
    root = useRef<HTMLElement>(null);
  const manual = useRef<number | null>(null);
  const step = progress < 0.73 ? 0 : progress < 1.43 ? 1 : 2;
  useEffect(() => {
    const section = root.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false;
    function sample() {
      frame = 0;
      if (!visible || document.hidden || motion.matches) return;
      if (manual.current !== null && Math.abs(scrollY - manual.current) < 40)
        return;
      manual.current = null;
      const range = section.offsetHeight - innerHeight;
      if (range <= 0) return;
      const t = Math.min(
        1,
        Math.max(0, -section.getBoundingClientRect().top / range),
      );
      move(Math.min(2, Math.max(0, t * 2.32 - 0.16)));
    }
    function queue() {
      if (visible && !frame) frame = requestAnimationFrame(sample);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      queue();
    });
    observer.observe(section);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    motion.addEventListener("change", queue);
    document.addEventListener("visibilitychange", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      motion.removeEventListener("change", queue);
      document.removeEventListener("visibilitychange", queue);
    };
  }, []);
  return (
    <section ref={root} id="pipeline" data-lesson="voxel-assembly">
      <div className="assemblyPin">
        <div className="assemblyIntro">
          <a className="eyebrow" href="/glossary/bits-to-atoms">
            From bits to atoms
          </a>
          <h2>How a device takes shape</h2>
        </div>
        <div className="assemblyStage">
          <Viewer
            step={step}
            progress={progress}
            names={steps.map((s) => s[0])}
          />
          <div className="assemblyTrack" aria-hidden="true">
            <i
              style={{
                transform: "scaleX(" + (0.04 + (0.96 * progress) / 2) + ")",
              }}
            />
          </div>
        </div>
        <div className="assemblyText">
          <div className="step">
            {steps.map(([name], i) => (
              <button
                key={name}
                aria-pressed={step === i}
                onClick={() => {
                  manual.current = scrollY;
                  move(target[i]);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <h3>{titles[step]}</h3>
          <p>{steps[step][1]}</p>
          <a
            href={
              [
                "/guides/code-first-eda",
                "/glossary/dfm-dfa",
                "/guides/fab-mcps-and-apis",
              ][step]
            }
          >
            {
              [
                "Read the design guide",
                "Explore manufacturing checks",
                "Read the factory guide",
              ][step]
            }{" "}
            →
          </a>
        </div>
      </div>
    </section>
  );
}
