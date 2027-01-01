import { useId } from "react";
import styles from "./InstrumentArt.module.css";

// Decorative schematics only. The calculator keeps the numbers and warnings.
export function TraceArt({
  mil,
  internal,
}: {
  mil: number;
  internal: boolean;
}) {
  const path = "M34 49H67L86 30H126";
  // A logarithmic width keeps the range from fine traces to power rails legible.
  const stroke = 1.6 + 2.2 * Math.log1p(mil / 4);
  return (
    <svg viewBox="0 0 160 84" aria-hidden="true" data-instrument="trace">
      <ellipse
        cx="77"
        cy="68"
        rx="68"
        ry="6"
        fill="currentColor"
        opacity=".07"
      />
      <path fill="#114635" d="M6 56h111v10H6z" />
      <path fill="#07855f" d="m117 56 37-35v10l-37 35z" />
      <path fill="#178b65" d="M6 56 43 21h111l-37 35z" />
      <path
        d="M7 56h110l36-34M12 60h104l34-32"
        fill="none"
        stroke="#79f3bc"
        opacity=".55"
      />
      <path
        d="M38 37h20l12-11h23M78 51l12-12h26"
        stroke="#60c599"
        fill="none"
      />
      <g opacity={mil ? 1 : 0}>
        <g
          fill="none"
          strokeLinejoin="round"
          className={styles.trace}
          strokeWidth={stroke}
        >
          <path d={path} stroke={internal ? "#b6ce94" : "#ffbe76"} />
          <path
            key={String(internal)}
            d={path}
            pathLength={1}
            stroke="#fff5da"
            className={styles.current}
          />
        </g>
        {[
          [34, 49],
          [126, 30],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y}) skewX(-16)`}>
            <ellipse rx="10" ry="6.5" fill="#ffdb96" stroke="#ffebbf" />
            <ellipse rx="4.5" ry="3" fill="#2b4534" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function CellArt({
  usable,
  capacity,
}: {
  usable: number;
  capacity: number;
}) {
  return (
    <svg viewBox="0 0 160 84" aria-hidden="true" data-instrument="battery">
      <ellipse
        cx="77"
        cy="69"
        rx="64"
        ry="5"
        fill="currentColor"
        opacity=".07"
      />
      <path fill="#1b5541" d="M9 28h107v36H9z" />
      <path fill="#75bda1" d="m9 28 16-14h107l-16 14z" />
      <path fill="#247256" d="m116 28 16-14v36l-16 14z" />
      <path fill="none" d="M9 28h107l16-14M116 28v36" stroke="#a6e2c6" />
      <path fill="#8baf9e" d="M118 34h14v20h-14z" />
      <path fill="#d1e4db" d="M118 34l11-9h14l-11 9z" />
      <path fill="#507566" d="m132 34 11-9v20l-11 9z" />
      <g key={capacity}>
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`translate(${14 + i * 9.8} 34)`}>
            <rect width="8" height="25" rx="1.4" fill="#14362e" />
            <g
              className={styles.charge}
              style={{
                opacity: Math.max(0, Math.min(1, usable / 10 - i)),
                animationDelay: i * 34 + "ms",
              }}
            >
              <rect width="8" height="25" rx="1.4" fill="#6eeeb1" />
              <path d="M1 2h6" stroke="#dcffdd" strokeWidth="2" />
              <path d="M1 23h6" stroke="#32bb8a" strokeWidth="2" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function LampArt({ color }: { color?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 160 84" aria-hidden="true" data-instrument="led">
      <defs>
        <linearGradient id={id} x2="1" y2=".25">
          <stop stopColor="#132b37" stopOpacity=".62" />
          <stop offset=".32" stopColor="white" stopOpacity=".27" />
          <stop offset=".69" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="#18353a" stopOpacity=".55" />
        </linearGradient>
        <radialGradient id={id + "-light"}>
          <stop stopColor="white" />
          <stop
            offset=".4"
            stopColor={color || "transparent"}
            stopOpacity=".58"
          />
          <stop offset="1" stopColor={color || "transparent"} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="78"
        cy="74"
        rx="58"
        ry="5"
        fill="currentColor"
        opacity=".07"
      />
      <path fill="#114635" d="M15 65h105v6H15z" />
      <path fill="#27865c" d="m120 65 25-20v6l-25 20z" />
      <path fill="#169168" d="m15 65 25-20h105l-25 20z" />
      <path
        d="M30 61h23l9-7h8m20 0h10l6-5h28"
        stroke="#ffd591"
        strokeWidth="3"
        fill="none"
      />
      <path d="M70 54V36m20 18V36" stroke="#91a7a1" strokeWidth="5" />
      <path d="M69 54V36m20 18V36" stroke="#dfeaef" strokeWidth="2" />
      <g style={{ color: color || "#81939a" }} className={styles.lamp}>
        <ellipse
          cx="80"
          cy="43"
          rx="24"
          ry="6"
          fill="currentColor"
          stroke="#284339"
          strokeOpacity=".38"
        />
        <path
          d="M60 42V25a20 20 0 0 1 40 0v17q-20 8-40 0"
          fill="currentColor"
        />
        <path
          d="M60 42V25a20 20 0 0 1 40 0v17q-20 8-40 0"
          fill={`url(#${id})`}
          stroke="#284339"
          strokeOpacity=".18"
        />
        {color && (
          <ellipse
            key={color}
            className={styles.light}
            cx="80"
            cy="27"
            rx="48"
            ry="33"
            fill={`url(#${id}-light)`}
          />
        )}
        <path
          d="M66 26q0-11 9-14"
          fill="none"
          stroke="white"
          strokeWidth="3.3"
          strokeLinecap="round"
          opacity=".77"
        />
      </g>
    </svg>
  );
}
