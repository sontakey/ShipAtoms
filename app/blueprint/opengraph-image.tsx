import { ImageResponse } from "next/og";
export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const alt = "ShipAtoms hardware blueprint";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#f1f8f5",
        color: "#092b32",
        padding: 70,
        fontSize: 34,
        border: "12px solid #123b42",
      }}
    >
      <div>SHIPATOMS / BENCH SERIES</div>
      <div style={{ fontSize: 72, marginTop: 45 }}>
        Idea-to-Hardware Blueprint
      </div>
      <svg width="1040" height="160" viewBox="0 0 1040 160">
        <path
          d="M20 80H260L310 30H490V130H310V30M490 80H710L760 130H1010M710 80L760 30H1010M340 55H460V105H340Z"
          fill="none"
          stroke="#097066"
          strokeWidth="6"
        />
        {[
          [20, 80],
          [1010, 30],
          [1010, 130],
        ].map(([cx, cy]) => (
          <circle key={cy} cx={cx} cy={cy} r="12" fill="#097066" />
        ))}
      </svg>
      <div>01 Board / 02 Firmware / 03 PCB / 04 Test</div>
    </div>,
    size,
  );
}
