const paths = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  box: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M7.5 5l9 4v4",
  art: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 17l6-6 4 4 3-3 5 5 M16 7a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 1 1 2.5 0",
  style:
    "M3 7h5m5 0h8M3 17h9m5 0h4 M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  board:
    "M4 3h12l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2z M8 17v-5l4-4h2M7 7h1M15 16h2",
  finish:
    "M12 2C10 6 4.5 10 4.5 14a7.5 7.5 0 1 0 15 0C19.5 10 14 6 12 2Z M8 14a4 4 0 0 0 4 4",
  share: "M12 15V2m-5 5 5-5 5 5M5 11H3v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8h-2",
  more: "M5 12h.1M12 12h.1M19 12h.1",
  undo: "M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v1",
  redo: "M15 5l6 6-6 6m5-6H10a6 6 0 0 0-6 6v1",
  down: "m6 9 6 6 6-6",
  up: "m6 15 6-6 6 6",
  zoomIn: "M5 12h14M12 5v14",
  zoomOut: "M5 12h14",
  reset: "M3 9V3m0 6h6M3.5 9a9 9 0 1 1 1 8",
  flip: "M2 12a10 5 0 1 0 4-4M2 6v6h6m4-9v3m0 12v3",
  tilt: "M7 7l11 5-11 5z",
  pause: "M8 6v12m8-12v12",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  check: "m5 12 5 5L20 7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  close: "m5 5 14 14M5 19 19 5",
  copy: "M8 8h12v13H8zM15 5V3H3v12h2",
  cube: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10",
  layers: "m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  external: "M6 18 18 6M6 6h12v12",
  saved:
    "M8 18H6a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 1 10h-1M9 14l2.5 2.5L16 12",
};
export type IconName = keyof typeof paths;
export function PcbIcon({
  name,
  size = 19,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
