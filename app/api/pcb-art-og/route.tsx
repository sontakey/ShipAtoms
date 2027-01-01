import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { board, masks, templates } from "@/lib/pcb-art-studio/design";
import { decodeDesign } from "@/lib/pcb-art-studio/share";

export const runtime = "nodejs";

const MASK_PALETTE: Record<string, { bg: string; covered: string; ink: string; edge: string }> = {
  Black: { bg: "#12171b", covered: "#222a32", ink: "#f4f5ef", edge: "#988b62" },
  "Matte Black": { bg: "#1a1c20", covered: "#272a30", ink: "#f2f3ed", edge: "#8a805c" },
  White: { bg: "#ecebe5", covered: "#d6d4cb", ink: "#191d1b", edge: "#b0a57c" },
  Green: { bg: "#09563c", covered: "#167a54", ink: "#f5f6f1", edge: "#a69e6c" },
  Blue: { bg: "#0e3e6c", covered: "#1c5c94", ink: "#f5f6f1", edge: "#9e966c" },
  Red: { bg: "#842026", covered: "#a83036", ink: "#f6f6f1", edge: "#a4966c" },
  Purple: { bg: "#4a2068", covered: "#68348a", ink: "#f6f6f1", edge: "#9c926a" },
};

function buildBoardSvgDataUri(code: string | null): {
  uri: string;
  title: string;
  subtitle: string;
  specs: string;
  maskHex: string;
  finish: string;
} {
  const d = decodeDesign(code);
  const b = board(d);
  const pal = MASK_PALETTE[d.mask] || MASK_PALETTE.Black;
  const isEnig = d.finish === "ENIG Gold";
  const templateName = templates[d.template] || templates[0];
  const label = d.title.trim() || templateName;

  // Downsample board cells to a crisp lightweight SVG artwork grid for instant 1200x630 rendering
  const stepX = Math.max(1, Math.floor(b.W / 96));
  const stepY = Math.max(1, Math.floor(b.H / 64));
  const cols = Math.ceil(b.W / stepX);
  const rows = Math.ceil(b.H / stepY);

  const svgW = 540;
  const svgH = Math.round((svgW * b.h) / b.w);
  const cellW = svgW / cols;
  const cellH = svgH / rows;

  const coveredRects: string[] = [];
  const metalRects: string[] = [];
  const inkRects: string[] = [];
  const glassRects: string[] = [];

  for (let r = 0; r < rows; r++) {
    const j = Math.min(b.H - 1, r * stepY);
    let c = 0;
    while (c < cols) {
      const i = Math.min(b.W - 1, c * stepX);
      const val = b.cells[j * b.W + i];
      let end = c + 1;
      while (end < cols && b.cells[j * b.W + Math.min(b.W - 1, end * stepX)] === val) end++;
      if (val !== 0) {
        const rect =
          '<rect x="' +
          (c * cellW).toFixed(1) +
          '" y="' +
          (r * cellH).toFixed(1) +
          '" width="' +
          ((end - c) * cellW + 0.4).toFixed(1) +
          '" height="' +
          (cellH + 0.4).toFixed(1) +
          '"/>';
        if (val === 1) coveredRects.push(rect);
        else if (val === 2) metalRects.push(rect);
        else if (val === 3) inkRects.push(rect);
        else if (val === 4) glassRects.push(rect);
      }
      c = end;
    }
  }

  const rx = d.template === 2 ? svgW / 2 : d.template === 0 ? (3 / b.w) * svgW : 6;
  const holesSvg = b.holes
    .map((p) => {
      const cx = (p.x / b.w) * svgW;
      const cy = (p.y / b.h) * svgH;
      const rr = (p.r / b.w) * svgW;
      const pad = p.pad
        ? '<circle cx="' +
          cx.toFixed(1) +
          '" cy="' +
          cy.toFixed(1) +
          '" r="' +
          (rr + 4).toFixed(1) +
          '" fill="url(#metal)"/>'
        : "";
      return (
        pad +
        '<circle cx="' +
        cx.toFixed(1) +
        '" cy="' +
        cy.toFixed(1) +
        '" r="' +
        rr.toFixed(1) +
        '" fill="#dfeee5" stroke="' +
        pal.edge +
        '" stroke-width="1.5"/>'
      );
    })
    .join("");

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    (svgW + 24) +
    '" height="' +
    (svgH + 28) +
    '" viewBox="0 0 ' +
    (svgW + 24) +
    " " +
    (svgH + 28) +
    '">' +
    "<defs>" +
    '<linearGradient id="metal" x1="0%" y1="0%" x2="100%" y2="100%">' +
    (isEnig
      ? '<stop offset="0%" stop-color="#fff0b8"/><stop offset="32%" stop-color="#f5c85b"/><stop offset="68%" stop-color="#d79b31"/><stop offset="100%" stop-color="#fbe08a"/>'
      : '<stop offset="0%" stop-color="#f5f8fb"/><stop offset="38%" stop-color="#cfd7de"/><stop offset="72%" stop-color="#9aa5b0"/><stop offset="100%" stop-color="#e7edf2"/>') +
    "</linearGradient>" +
    '<linearGradient id="gloss" x1="0%" y1="0%" x2="100%" y2="85%">' +
    '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>' +
    '<stop offset="35%" stop-color="#ffffff" stop-opacity="0.04"/>' +
    '<stop offset="65%" stop-color="#000000" stop-opacity="0.08"/>' +
    '<stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/>' +
    "</linearGradient>" +
    '<clipPath id="boardClip"><rect x="12" y="8" width="' +
    svgW +
    '" height="' +
    svgH +
    '" rx="' +
    rx.toFixed(1) +
    '"/></clipPath>' +
    "</defs>" +
    // FR-4 edge thickness extrusion
    '<rect x="12" y="16" width="' +
    svgW +
    '" height="' +
    svgH +
    '" rx="' +
    rx.toFixed(1) +
    '" fill="' +
    pal.edge +
    '"/>' +
    // Main soldermask face
    '<g clip-path="url(#boardClip)">' +
    '<rect x="12" y="8" width="' +
    svgW +
    '" height="' +
    svgH +
    '" fill="' +
    pal.bg +
    '"/>' +
    '<g transform="translate(12,8)" fill="' +
    pal.covered +
    '">' +
    coveredRects.join("") +
    "</g>" +
    '<g transform="translate(12,8)" fill="url(#metal)">' +
    metalRects.join("") +
    "</g>" +
    '<g transform="translate(12,8)" fill="' +
    pal.ink +
    '">' +
    inkRects.join("") +
    "</g>" +
    '<g transform="translate(12,8)" fill="' +
    (d.light ? "#ffdb7c" : "#cbb783") +
    '">' +
    glassRects.join("") +
    "</g>" +
    '<g transform="translate(12,8)">' +
    holesSvg +
    "</g>" +
    '<rect x="12" y="8" width="' +
    svgW +
    '" height="' +
    svgH +
    '" fill="url(#gloss)"/>' +
    "</g>" +
    '<rect x="12" y="8" width="' +
    svgW +
    '" height="' +
    svgH +
    '" rx="' +
    rx.toFixed(1) +
    '" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>' +
    "</svg>";

  const uri = "data:image/svg+xml;base64," + Buffer.from(svg, "utf8").toString("base64");
  return {
    uri,
    title: label,
    subtitle: templateName + " PCB Art",
    specs: b.w + " x " + b.h + " x " + b.thickness + " mm  |  " + d.mask + "  |  " + d.finish,
    maskHex: masks[d.mask as keyof typeof masks] || "#191e22",
    finish: d.finish,
  };
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const info = buildBoardSvgDataUri(code);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "44px 56px",
          background: "linear-gradient(135deg, #eff8ee 0%, #dcece3 100%)",
          color: "#153127",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "4px",
                background: "#124c36",
              }}
            />
            <span style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              ShipAtoms
            </span>
            <span style={{ fontSize: "18px", color: "#3d6152", marginLeft: "8px" }}>
              PCB Art Studio
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 16px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.78)",
              border: "1px solid #b8d3c3",
              fontSize: "16px",
              fontWeight: 600,
              color: "#153127",
            }}
          >
            Interactive 3D + Gerber Export
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "42px",
            flex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              maxWidth: "430px",
            }}
          >
            <span
              style={{
                fontSize: "16px",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "#2b5e49",
              }}
            >
              {info.subtitle}
            </span>
            <div
              style={{
                fontSize: "48px",
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                color: "#10281f",
              }}
            >
              {info.title}
            </div>
            <div style={{ fontSize: "20px", lineHeight: 1.45, color: "#2d4c3f" }}>
              Spin this board in 3D, inspect real FR-4 and {info.finish} layers, and download
              fabrication-ready Gerbers.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "590px",
              height: "410px",
              borderRadius: "24px",
              background: "rgba(255,255,255,0.42)",
              border: "1px solid rgba(133, 173, 150, 0.45)",
              boxShadow: "0 24px 48px rgba(18, 52, 39, 0.16)",
              padding: "18px",
            }}
          >
            <img
              src={info.uri}
              alt={info.title}
              style={{
                maxWidth: "540px",
                maxHeight: "365px",
                objectFit: "contain",
                transform: "rotate(-3deg)",
              }}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "17px",
            color: "#315345",
          }}
        >
          <span>{info.specs}</span>
          <span>shipatoms.com/tools/pcb-art-studio</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    },
  );
}
