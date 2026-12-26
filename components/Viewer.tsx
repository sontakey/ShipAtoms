"use client";
import { useEffect, useRef, useState } from "react";

const modes = ["PCB Stack", "Enclosure CAD", "Atom Lattice", "Fab MCP"];
const icons = [
  "M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5",
  "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10",
  "M12 2C4 2 4 22 12 22S20 2 12 2M2 12C2 4 22 4 22 12S2 20 2 12M11 12h2",
  "M3 4h18v6H3z M3 14h18v6H3z M6 7h3 M6 17h3",
];

const specs = [
  ["PCB Stack", "Copper traces", "Mounting holes"],
  ["Enclosure CAD", "Vented lid", "Mounting holes"],
  ["Atom Lattice", "Lattice nodes", "Nearest neighbors"],
  ["Fab MCP", "Service layers", "Interface ports"],
];
export default function Viewer({
  step,
  names,
}: {
  step?: number;
  names?: string[];
}) {
  const pipeline = step !== undefined;
  const [selected, setMode] = useState(0),
    mode = pipeline ? 1 : selected,
    [gap, setGap] = useState(56),
    [pause, stop] = useState(false);
  const ref = useRef<HTMLDivElement>(null),
    tip = useRef<HTMLElement>(null);
  const state = useRef({
    yaw: -0.68,
    pitch: 0.5,
    drag: false,
    x: 0,
    y: 0,
    mode,
    gap,
    pause,
    step: step ?? 0,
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
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      import("@/lib/cloud").then(({ mount }) => {
        if (!abort.signal.aborted)
          return mount(host, state.current, pipeline, abort.signal);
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
    Object.assign(state.current, { gap, pause, mode, step: step ?? 0 });
    state.current.draw();
  }, [gap, pause, mode, step]);
  const label = pipeline ? names![step] : modes[mode];
  function orbit(dx: number, dy: number) {
    let s = state.current;
    s.yaw += dx * 0.009;
    s.pitch = Math.min(1.35, Math.max(-1.35, s.pitch + dy * 0.009));
    s.draw();
  }
  return (
    <div className={pipeline ? "viewer process-view" : "viewer main-view"}>
      <div
        className="stage"
        ref={ref}
        tabIndex={0}
        role="group"
        aria-label={label + ". Drag or use arrow keys to orbit."}
        onKeyDown={(e) => {
          if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            orbit(
              e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0,
              e.key === "ArrowDown" ? 10 : e.key === "ArrowUp" ? -10 : 0,
            );
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(state.current, {
            drag: true,
            x: e.clientX,
            y: e.clientY,
          });
        }}
        onLostPointerCapture={() => {
          state.current.drag = false;
          state.current.draw();
        }}
        onPointerMove={(e) => {
          const s = state.current;
          if (s.drag) {
            orbit(e.clientX - s.x, e.clientY - s.y);
            s.x = e.clientX;
            s.y = e.clientY;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          tip.current!.style.left =
            Math.max(
              0,
              Math.min(rect.width - 156, e.clientX - rect.left + 12),
            ) + "px";
          tip.current!.style.top =
            Math.min(rect.height - 32, e.clientY - rect.top + 12) + "px";
        }}
      >
        <small ref={tip}>{pipeline ? label : specs[mode][2]}</small>
        {!pipeline && (
          <div className="callout mono">
            <svg width="1" height="1" fill="none" aria-hidden>
              <path d="M116 5H60L6 59" stroke="#7bd484" />
              <circle cx="6" cy="59" r="4" fill="#7cff6b" />
            </svg>
            <b>{specs[mode][1]}</b>
            <span>{specs[mode][2]}</span>
          </div>
        )}
      </div>
      <div className="figure mono">
        <span>
          FIG. 0{(step ?? mode) + 1} &nbsp;/&nbsp; {label}
        </span>
        <button
          type="button"
          aria-label={pause ? "Resume orbit" : "Pause orbit"}
          onClick={() => stop(!pause)}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden
          >
            <path
              d={pause ? "M4 2L14 8L4 14Z" : "M3 2h3v12H3zM10 2h3v12h-3z"}
            />
          </svg>
        </button>
      </div>
      <span className="hint mono">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M2 12h20M6 8l-4 4 4 4m12-8 4 4-4 4M12 2v20m-4-16 4-4 4 4m-8 12 4 4 4-4" />
        </svg>{" "}
        Drag to orbit
      </span>
      {!pipeline && (
        <div className="controls">
          <div className="modes">
            {modes.map((name, i) => (
              <button
                key={name}
                aria-pressed={i === mode}
                onClick={() => setMode(i)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d={icons[i]} />
                </svg>
                {name}
              </button>
            ))}
          </div>
          <label className="mono">
            Z-STACK
            <input
              type="range"
              min="0"
              max="100"
              value={gap}
              onChange={(e) => setGap(+e.target.value)}
              style={{
                background: `linear-gradient(to right,var(--green) ${gap}%,#363e37 ${gap}%)`,
              }}
            />
            <output>{gap}%</output>
          </label>
        </div>
      )}
    </div>
  );
}
