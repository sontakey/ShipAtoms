"use client";
import { useEffect, useRef } from "react";

export default function DispatchScene({
  art,
  delivered = false,
}: {
  art: "bench" | "post" | "projects" | "blog" | "robots";
  delivered?: boolean;
}) {
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scene.current!;
    let visible = false;
    const sync = () =>
      el.toggleAttribute("data-playing", visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) el.setAttribute("data-seen", "");
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const image = art === "post" || art === "bench" ? art : "feature-" + art;
  return (
    <div
      ref={scene}
      className="dispatch-scene"
      data-art={art}
      aria-hidden="true"
      style={
        {
          "--day": `url(/images/newsletter/${image}.webp)`,
          "--night": `url(/images/newsletter/night-${image}.webp)`,
        } as React.CSSProperties
      }
    >
      <div className="dispatch-model" key={art}>
        <div className="dispatch-back" />
        {art === "bench" && <div className="dispatch-joint" />}
        <svg viewBox="0 0 300 300" fill="none">
          <g className="dispatch-rings">
            <ellipse
              cx="150"
              cy="150"
              rx="143"
              ry="68"
              transform="rotate(36 150 150)"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="170 248 96 185"
            />
            <g transform="rotate(-38 150 150) translate(0 81) scale(1 .46)">
              <circle
                cx="150"
                cy="150"
                r="144"
                stroke="currentColor"
                strokeWidth="3"
              />
              <circle
                cx="150"
                cy="150"
                r="141"
                stroke="white"
                strokeWidth="1.6"
                opacity=".8"
              />
              <g className="dispatch-satellite">
                <ellipse
                  cx="294"
                  cy="150"
                  rx="6"
                  ry="11"
                  fill="#fb914f"
                  stroke="white"
                  strokeWidth="1.5"
                />
              </g>
            </g>
          </g>
          {["translate(32 78)", "translate(258 215)"].map((transform, i) => (
            <g key={transform} transform={transform}>
              <g className="dispatch-cube" fill={i ? "#75b997" : "#ffbc87"}>
                <path d="M0 0l9-5 9 5v10l-9 5-9-5z" />
                <path d="M0 0l9-5 9 5-9 5z" fill="white" opacity=".42" />
                <path d="M9 5l9-5v10l-9 5z" fill="#173927" opacity=".24" />
              </g>
            </g>
          ))}
        </svg>
        {delivered && (
          <span className="dispatch-seal">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="m8 16 5 5 11-11"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
