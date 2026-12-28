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
