const marks = {
  sense: "M3 16Q16 -2 29 16Q16 34 3 16Z M21 16A5 5 0 1 1 11 16A5 5 0 1 1 21 16",
  think: "M2 10L16 3L30 10L16 17Z M2 16L16 23L30 16 M2 22L16 29L30 22",
  act: "M5 8L13 16L5 24M14 8L22 16L14 24M27 6V26",
  make: "M16 2L29 9V23L16 30L3 23V9Z M3 9L16 16L29 9 M16 16V30",
  test: "M3 17H9L13 6L19 26L23 17H29",
};
export function stage(type: string) {
  if (/Sensor|Dataset/.test(type)) return "sense";
  if (/model|framework|Edge/.test(type)) return "think";
  if (/Simulator/.test(type)) return "test";
  if (/Design|Manufacturing|Arm|Biped|Humanoid|Quadruped/.test(type))
    return "make";
  return "act";
}
export function Mark({ type }: { type: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pa-mark"
      data-stage={stage(type)}
      viewBox="0 0 32 32"
    >
      <path d={marks[stage(type)]} />
    </svg>
  );
}
export function SignalLoop() {
  return (
    <svg
      className="pa-loop"
      viewBox="0 0 464 246"
      role="img"
      aria-label="A camera senses a target, a model chooses a move and a motor acts. The camera checks the result."
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path
          d="M62 104H402V178Q402 203 377 203H87Q62 203 62 178Z"
          opacity=".33"
        />
        <path
          className="pa-flow"
          d="M62 104H402V178Q402 203 377 203H87Q62 203 62 178Z"
          strokeWidth="3"
          strokeDasharray="9 34"
        />
        {(
          [
            ["sense", "Camera"],
            ["think", "Model"],
            ["act", "Motor"],
          ] as const
        ).map(([key, label], i) => (
          <g key={key} transform={`translate(${62 + 170 * i} 104)`}>
            <circle r="54" fill="var(--panel)" strokeOpacity=".45" />
            <circle r="45" fill="var(--tint)" strokeDasharray="2 6" />
            <path
              transform="translate(-26 -26) scale(1.625)"
              d={marks[key]}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              y="-69"
              fill="currentColor"
              stroke="none"
              textAnchor="middle"
              fontSize="18"
              fontWeight="600"
            >
              {key.toUpperCase()}
            </text>
            <rect
              x="-37"
              y="60"
              width="74"
              height="25"
              rx="8"
              fill="var(--panel)"
              stroke="none"
            />
            <text
              y="78"
              fill="var(--dim)"
              stroke="none"
              textAnchor="middle"
              fontSize="16"
            >
              {label}
            </text>
          </g>
        ))}
        <path
          d="M142 98L149 104L142 110M312 98L319 104L312 110M236 197L229 203L236 209"
          strokeWidth="3"
        />
      </g>
      <text x="232" y="232" textAnchor="middle" fontSize="15" fill="var(--dim)">
        Check the result
      </text>
    </svg>
  );
}
