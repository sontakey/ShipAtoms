"use client";
import { useEffect, useRef, useState } from "react";
import Viewer from "./Viewer";
export default function Pipeline({ steps }: { steps: string[][] }) {
  const [step, change] = useState(0);
  const root = useRef<HTMLElement>(null);
  const manual = useRef(false);
  useEffect(() => {
    const section = root.current!,
      motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false;
    function sample() {
      frame = 0;
      if (
        !visible ||
        document.hidden ||
        motion.matches ||
        manual.current ||
        section.contains(document.activeElement)
      )
        return;
      const rect = section
        .querySelector(".process-view")!
        .getBoundingClientRect();
      const center = (rect.top + rect.height / 2) / innerHeight;
      change(center > 0.66 ? 0 : center > 0.34 ? 1 : 2);
    }
    function queue() {
      if (visible && !frame) frame = requestAnimationFrame(sample);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) manual.current = false;
      queue();
    });
    observer.observe(section);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.addEventListener("visibilitychange", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("visibilitychange", queue);
    };
  }, []);
  return (
    <section ref={root} data-lesson="assembly" id="pipeline" className="shelf">
      <div>
        <a className="eyebrow" href="/glossary/bits-to-atoms">
          Bits → DFM Gate → Atoms
        </a>
        <h2>Review before release</h2>
        {steps.map(([name, detail], i) => (
          <div key={name} className="step">
            <button
              aria-expanded={i === step}
              aria-controls={"step-" + i}
              onClick={() => {
                manual.current = true;
                change(i);
              }}
            >
              <small>0{i + 1}</small>
              {name}
              <span>{step === i ? "−" : "+"}</span>
            </button>
            <div hidden={step !== i} id={"step-" + i}>
              <p>{detail}</p>
              <a
                href={
                  [
                    "/guides/code-first-eda",
                    "/glossary/dfm-dfa",
                    "/guides/fab-mcps-and-apis",
                  ][i]
                }
              >
                Read the {["design guide", "DFM notes", "factory guide"][i]} →
              </a>
            </div>
          </div>
        ))}
      </div>
      <div>
        <Viewer step={step} names={steps.map((s) => s[0])} />
        <p className="assemblyCaption">
          {
            [
              "Bits · Mark the sensor opening in the case drawing.",
              "Design for manufacturing · Check that the opening clears the sensor after assembly.",
              "Atoms · Fit the board in the first case and test the sensor through the opening.",
            ][step]
          }
        </p>
      </div>
    </section>
  );
}
