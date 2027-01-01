"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildOutlinePoints,
  buildPcbArtZip,
  encodeQrMatrix,
  FINISH_PALETTE,
  MASK_PALETTE,
  type BoardShape,
  type PcbArtBuildInput,
  type SolderMaskColor,
  type SurfaceFinish,
  type ToneLayer,
} from "@/lib/gerber";
import { track } from "@/lib/analytics";
import { FilterSelect } from "@/components/Filters";
import styles from "./pcb-art.module.css";

type PresetId = "wave" | "lamp" | "coaster" | "poster";

const SIZE_PRESETS = [
  { label: "Business card (85 x 55 mm)", w: 85, h: 55 },
  { label: "Coaster (90 x 90 mm)", w: 90, h: 90 },
  { label: "Wall panel (100 x 100 mm)", w: 100, h: 100 },
  { label: "Framed panel (150 x 100 mm)", w: 150, h: 100 },
] as const;

const MASK_COLORS: SolderMaskColor[] = ["black", "green", "blue", "red", "white", "purple"];

/** Generate original procedural luminance grids (0..255) for built-in presets. */
function makePresetLuminance(preset: PresetId, cols: number, rows: number): Uint8Array {
  const out = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const ny = r / (rows - 1);
    for (let c = 0; c < cols; c++) {
      const nx = c / (cols - 1);
      const dx = nx - 0.5;
      const dy = ny - 0.5;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      let v = 30;

      if (preset === "wave") {
        // Original layered geometric wave + concentric sun rings
        const sun = Math.hypot(nx - 0.72, ny - 0.28);
        const w1 = 0.52 + 0.12 * Math.sin(nx * 10.5) + 0.04 * Math.cos(nx * 24);
        const w2 = 0.67 + 0.09 * Math.sin(nx * 13.0 + 1.4);
        const w3 = 0.8 + 0.06 * Math.sin(nx * 16.0 + 2.8);
        if (sun < 0.13) v = 245;
        else if (Math.abs(sun - 0.19) < 0.015 || Math.abs(sun - 0.25) < 0.012) v = 195;
        else if (Math.abs(ny - w1) < 0.022 || Math.abs(ny - w2) < 0.02 || Math.abs(ny - w3) < 0.018) v = 235;
        else if (ny > w3) v = 185;
        else if (ny > w2) v = 130;
        else if (ny > w1) v = 85;
        else v = (c + r) % 9 === 0 ? 115 : 35;
      } else if (preset === "lamp") {
        // Backlit circuitry lamp mandala with glowing FR-4 windows
        const rings = Math.sin(dist * 42);
        const spokes = Math.cos(angle * 12);
        const trace = Math.abs(dx) < 0.02 || Math.abs(dy) < 0.02;
        if (dist < 0.11) v = 12; // Translucent backlit core
        else if (dist < 0.42 && rings > 0.35 && spokes > 0.1) v = 10; // Backlit FR-4 petals
        else if (dist < 0.46 && (Math.abs(rings) < 0.22 || trace)) v = 205; // Gold traces
        else if (dist > 0.45 && dist < 0.48) v = 245; // Silkscreen ring
        else v = 95;
      } else if (preset === "coaster") {
        // Concentric circuit hex traces for a 90x90mm coaster
        const ring = Math.floor(dist * 14);
        const radial = Math.abs(Math.sin(angle * 6));
        if (dist < 0.14) v = 240;
        else if (ring % 2 === 0 && radial > 0.18) v = 195;
        else if (radial < 0.06) v = 125;
        else v = 35;
      } else {
        // Gold trace architectural poster
        const gx = Math.abs(((nx * 8) % 1) - 0.5);
        const gy = Math.abs(((ny * 6) % 1) - 0.5);
        const diag = Math.abs(((nx + ny) * 6) % 1 - 0.5);
        if (gx < 0.06 || gy < 0.06) v = 200;
        else if (diag < 0.05) v = 245;
        else if ((Math.floor(nx * 8) + Math.floor(ny * 6)) % 2 === 0) v = 115;
        else v = 35;
      }
      out[r * cols + c] = Math.max(0, Math.min(255, Math.round(v)));
    }
  }
  return out;
}

export default function PcbArtTool() {
  const [mode, setMode] = useState<"image" | "card">("image");
  const [preset, setPreset] = useState<PresetId>("wave");
  const [widthMm, setWidthMm] = useState(100);
  const [heightMm, setHeightMm] = useState(100);
  const [shape, setShape] = useState<BoardShape>("rounded");
  const [maskColor, setMaskColor] = useState<SolderMaskColor>("black");
  const [finish, setFinish] = useState<SurfaceFinish>("enig");
  const [mountingHoles, setMountingHoles] = useState(true);
  const [bottomCopperPour, setBottomCopperPour] = useState(true);
  const [enableBacklit, setEnableBacklit] = useState(false);
  const [backlitPreview, setBacklitPreview] = useState(false);
  const [silkThresh, setSilkThresh] = useState(222);
  const [goldThresh, setGoldThresh] = useState(160);
  const [copperThresh, setCopperThresh] = useState(80);
  const [fr4Thresh, setFr4Thresh] = useState(24);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [customLuma, setCustomLuma] = useState<Uint8Array | null>(null);

  // Business card fields
  const [cardName, setCardName] = useState("SAMEER SONTAKEY");
  const [cardTitle, setCardTitle] = useState("VIBE MANUFACTURING");
  const [cardLinks, setCardLinks] = useState("shipatoms.com\n@claw_empire");
  const [cardQrUrl, setCardQrUrl] = useState("https://shipatoms.com/guides/pcb-art");
  const [cardShape, setCardShape] = useState<BoardShape>("synth");
  const [lanyardHole, setLanyardHole] = useState(true);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cols = 128;
  const rows = Math.max(48, Math.round((cols * heightMm) / Math.max(20, widthMm)));

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "card") setMode("card");
  }, []);

  const applyPreset = (id: PresetId) => {
    setPreset(id);
    setCustomLuma(null);
    setUploadedName(null);
    if (id === "wave") {
      setWidthMm(100);
      setHeightMm(100);
      setShape("rounded");
      setMaskColor("black");
      setFinish("enig");
      setEnableBacklit(false);
      setBacklitPreview(false);
    } else if (id === "lamp") {
      setWidthMm(100);
      setHeightMm(100);
      setShape("rounded");
      setMaskColor("black");
      setFinish("enig");
      setEnableBacklit(true);
      setBacklitPreview(true);
    } else if (id === "coaster") {
      setWidthMm(90);
      setHeightMm(90);
      setShape("hex");
      setMaskColor("blue");
      setFinish("enig");
      setEnableBacklit(false);
      setBacklitPreview(false);
    } else {
      setWidthMm(150);
      setHeightMm(100);
      setShape("standard");
      setMaskColor("black");
      setFinish("enig");
      setEnableBacklit(false);
      setBacklitPreview(false);
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const off = document.createElement("canvas");
        off.width = cols;
        off.height = rows;
        const ctx = off.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#111111";
        ctx.fillRect(0, 0, cols, rows);
        const scale = Math.min(cols / img.width, rows / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
        const data = ctx.getImageData(0, 0, cols, rows).data;
        const luma = new Uint8Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) {
          const a = data[i * 4 + 3] / 255;
          const r = data[i * 4] * a;
          const g = data[i * 4 + 1] * a;
          const b = data[i * 4 + 2] * a;
          luma[i] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        }
        setCustomLuma(luma);
        setUploadedName(file.name);
        track("pcbcard_generate", { mode: "image", shape, finish });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const lumaGrid = useMemo(() => {
    if (customLuma && customLuma.length === cols * rows) return customLuma;
    return makePresetLuminance(preset, cols, rows);
  }, [customLuma, preset, cols, rows]);

  const cells: ToneLayer[] = useMemo(() => {
    const arr = new Array<ToneLayer>(lumaGrid.length);
    for (let i = 0; i < lumaGrid.length; i++) {
      const v = lumaGrid[i];
      if (v >= silkThresh) arr[i] = "silkscreen";
      else if (v >= goldThresh) arr[i] = "gold";
      else if (v >= copperThresh) arr[i] = "copper_mask";
      else if (enableBacklit && v <= fr4Thresh) arr[i] = "fr4_backlit";
      else arr[i] = "mask_only";
    }
    return arr;
  }, [lumaGrid, silkThresh, goldThresh, copperThresh, enableBacklit, fr4Thresh]);

  const activeInput: PcbArtBuildInput = useMemo(() => {
    if (mode === "image") {
      return {
        mode: "image",
        title: uploadedName || preset,
        widthMm,
        heightMm,
        cols,
        rows,
        cells,
        shape,
        maskColor,
        finish,
        mountingHoles,
        bottomCopperPour,
      };
    }
    return {
      mode: "card",
      name: cardName,
      title: cardTitle,
      links: cardLinks,
      qrUrl: cardQrUrl,
      widthMm: 85,
      heightMm: 55,
      shape: cardShape,
      maskColor,
      finish,
      lanyardHole,
    };
  }, [
    mode,
    uploadedName,
    preset,
    widthMm,
    heightMm,
    cols,
    rows,
    cells,
    shape,
    maskColor,
    finish,
    mountingHoles,
    bottomCopperPour,
    cardName,
    cardTitle,
    cardLinks,
    cardQrUrl,
    cardShape,
    lanyardHole,
  ]);

  // Live realistic top-down canvas render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = activeInput.widthMm;
    const h = activeInput.heightMm;
    const pxPerMm = 5;
    canvas.width = Math.round(w * pxPerMm);
    canvas.height = Math.round(h * pxPerMm);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pal = MASK_PALETTE[activeInput.maskColor];
    const fin = FINISH_PALETTE[activeInput.finish];
    const outline = buildOutlinePoints(activeInput.shape, w, h);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.beginPath();
    outline.forEach((p, idx) => {
      const px = p.x * pxPerMm;
      const py = (h - p.y) * pxPerMm;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = pal.mask;
    ctx.fill();
    ctx.clip();

    // Metallic sheen gradient for ENIG gold or HASL silver
    const metalGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    metalGrad.addColorStop(0, fin.metal);
    metalGrad.addColorStop(0.45, fin.highlight);
    metalGrad.addColorStop(1, fin.metal);

    if (activeInput.mode === "image") {
      const cw = canvas.width / activeInput.cols;
      const ch = canvas.height / activeInput.rows;
      for (let r = 0; r < activeInput.rows; r++) {
        for (let c = 0; c < activeInput.cols; c++) {
          const t = activeInput.cells[r * activeInput.cols + c];
          if (t === "mask_only") continue;
          if (t === "copper_mask") ctx.fillStyle = pal.copperUnderMask;
          else if (t === "gold") ctx.fillStyle = metalGrad;
          else if (t === "silkscreen") ctx.fillStyle = pal.silkscreen;
          else ctx.fillStyle = backlitPreview ? "#ffcf6e" : "#d8c394";
          ctx.fillRect(c * cw, r * ch, cw + 0.6, ch + 0.6);
        }
      }
      if (activeInput.mountingHoles) {
        const inset = Math.min(5, w * 0.08, h * 0.08);
        const pts: [number, number][] =
          activeInput.shape === "hex"
            ? [[w / 2, h - inset]]
            : [
                [inset, inset],
                [w - inset, inset],
                [w - inset, h - inset],
                [inset, h - inset],
              ];
        for (const [hx, hy] of pts) {
          ctx.beginPath();
          ctx.arc(hx * pxPerMm, (h - hy) * pxPerMm, 2.5 * pxPerMm, 0, Math.PI * 2);
          ctx.fillStyle = metalGrad;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(hx * pxPerMm, (h - hy) * pxPerMm, 1.6 * pxPerMm, 0, Math.PI * 2);
          ctx.fillStyle = backlitPreview ? "#101214" : "#eef4f0";
          ctx.fill();
        }
      }
    } else {
      const m = 5 * pxPerMm;
      // Decorative gold border
      ctx.strokeStyle = metalGrad;
      ctx.lineWidth = 2;
      ctx.strokeRect(m, m, canvas.width - m * 2, canvas.height - m * 2);

      // Decorative copper-under-mask traces
      ctx.strokeStyle = pal.copperUnderMask;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const y = canvas.height - m - (2.2 + i * 1.5) * pxPerMm;
        ctx.beginPath();
        ctx.moveTo(m + 10, y);
        ctx.lineTo(canvas.width * 0.42 - i * 10, y);
        ctx.lineTo(canvas.width * 0.46 - i * 10, y - 12);
        ctx.lineTo(canvas.width * 0.58, y - 12);
        ctx.stroke();
      }

      // Name in ENIG gold
      ctx.fillStyle = metalGrad;
      ctx.font = "700 20px 'IBM Plex Mono', monospace";
      ctx.fillText((activeInput.name || "YOUR NAME").toUpperCase().slice(0, 22), m + 14, m + 46);

      // Title in silkscreen
      ctx.fillStyle = pal.silkscreen;
      ctx.font = "500 13px 'IBM Plex Mono', monospace";
      ctx.fillText((activeInput.title || "HARDWARE BUILDER").toUpperCase().slice(0, 28), m + 14, m + 76);

      // Links in silkscreen
      ctx.font = "400 11px 'IBM Plex Mono', monospace";
      const lines = (activeInput.links || "shipatoms.com")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3);
      lines.forEach((line, idx) => {
        ctx.fillText(line.slice(0, 30), m + 14, m + 108 + idx * 20);
      });

      // QR code in exposed gold
      const qr = encodeQrMatrix(activeInput.qrUrl || "https://shipatoms.com");
      const qrSizePx = 26 * pxPerMm;
      const modPx = qrSizePx / qr.length;
      const qrX0 = canvas.width - m - qrSizePx - 10;
      const qrY0 = (canvas.height - qrSizePx) / 2;
      ctx.strokeStyle = pal.silkscreen;
      ctx.lineWidth = 1;
      ctx.strokeRect(qrX0 - 6, qrY0 - 6, qrSizePx + 12, qrSizePx + 12);
      ctx.fillStyle = metalGrad;
      for (let r = 0; r < qr.length; r++) {
        for (let c = 0; c < qr.length; c++) {
          if (qr[r][c]) {
            ctx.fillRect(qrX0 + c * modPx, qrY0 + r * modPx, modPx + 0.3, modPx + 0.3);
          }
        }
      }

      if (activeInput.lanyardHole) {
        const hx = (w / 2) * pxPerMm;
        const hy = 4.2 * pxPerMm;
        ctx.beginPath();
        ctx.arc(hx, hy, 2.5 * pxPerMm, 0, Math.PI * 2);
        ctx.fillStyle = metalGrad;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(hx, hy, 1.6 * pxPerMm, 0, Math.PI * 2);
        ctx.fillStyle = "#eef4f0";
        ctx.fill();
      }
    }

    ctx.restore();
    // Crisp board edge
    ctx.beginPath();
    outline.forEach((p, idx) => {
      const px = p.x * pxPerMm;
      const py = (h - p.y) * pxPerMm;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [activeInput, backlitPreview]);

  const downloadZip = useCallback(() => {
    track("pcbcard_generate", { mode: activeInput.mode, shape: activeInput.shape, finish: activeInput.finish });
    const { zip, files } = buildPcbArtZip(activeInput);
    const blob = new Blob([zip as BlobPart], { type: "application/zip" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeInput.mode === "card" ? "shipatoms-pcb-business-card-gerbers.zip" : "shipatoms-pcb-art-gerbers.zip";
    a.click();
    URL.revokeObjectURL(url);
    track("pcbcard_download", { mode: activeInput.mode, format: "gerber_zip" });
    setExportStatus(
      `Exported ${Object.keys(files).length} files (${(zip.byteLength / 1024).toFixed(1)} KB ZIP): F_Cu, B_Cu, F_Mask, B_Mask, F_Silkscreen, Edge_Cuts, drill, SVG & README.`,
    );
  }, [activeInput]);

  const downloadSvg = useCallback(() => {
    const { files } = buildPcbArtZip(activeInput);
    const blob = new Blob([files["pcb-art-preview.svg"]], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shipatoms-pcb-art-preview.svg";
    a.click();
    URL.revokeObjectURL(url);
    track("pcbcard_download", { mode: activeInput.mode, format: "svg" });
  }, [activeInput]);

  const pal = MASK_PALETTE[activeInput.maskColor];
  const fin = FINISH_PALETTE[activeInput.finish];

  return (
    <div>
      <div className={styles.tabs} role="tablist" aria-label="PCB art tool mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "image"}
          className={mode === "image" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setMode("image")}
        >
          Image / SVG to PCB Art
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "card"}
          className={mode === "card" ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setMode("card")}
        >
          Business Card Builder
        </button>
      </div>

      <div className={styles.workspace}>
        <section className={styles.previewCard} aria-label="Live board preview">
          <div className={backlitPreview && mode === "image" ? `${styles.previewStage} ${styles.previewStageBacklit}` : styles.previewStage}>
            <canvas ref={canvasRef} className={styles.canvas} />
          </div>
          <div className={styles.previewMeta}>
            <span>{activeInput.widthMm} x {activeInput.heightMm} mm · 2-layer FR-4</span>
            <span>{pal.label} · {fin.label}</span>
          </div>
          <div className={styles.legend}>
            <span className={styles.legendItem}><i className={styles.swatch} style={{ background: pal.silkscreen }} /> Silkscreen</span>
            <span className={styles.legendItem}><i className={styles.swatch} style={{ background: fin.metal }} /> Exposed {finish === "enig" ? "ENIG Gold" : "HASL"}</span>
            <span className={styles.legendItem}><i className={styles.swatch} style={{ background: pal.copperUnderMask }} /> Copper under mask</span>
            <span className={styles.legendItem}><i className={styles.swatch} style={{ background: pal.mask }} /> Soldermask</span>
            {mode === "image" && enableBacklit && (
              <span className={styles.legendItem}><i className={styles.swatch} style={{ background: backlitPreview ? "#ffcf6e" : "#d8c394" }} /> Translucent FR-4</span>
            )}
          </div>

          <div className={styles.actionsRow}>
            <button type="button" className={styles.primaryBtn} onClick={downloadZip}>
              Download Fab-Ready Gerber ZIP
            </button>
            <button type="button" className={styles.secondaryBtn} onClick={downloadSvg}>
              Download SVG Preview
            </button>
          </div>
          {exportStatus && <div className={styles.statusNote} role="status">{exportStatus}</div>}

          <div className={styles.orderBox}>
            <h3>Order your boards</h3>
            <p>
              Upload the downloaded ZIP directly to a PCB fab. Recommended settings: <strong>2 layers</strong>,{" "}
              <strong>{enableBacklit && mode === "image" ? "0.8 mm or 1.0 mm thickness (for LED backlighting)" : "1.6 mm thickness"}</strong>,{" "}
              <strong>{pal.label} soldermask</strong>, <strong>{fin.label}</strong>, and select <strong>Remove Order Number</strong> so the factory code does not print over your artwork.
            </p>
            <div className={styles.actionsRow}>
              <a
                href="https://pcbway.com/g/UEB5kp"
                target="_blank"
                rel="sponsored nofollow noopener" data-purchase="manufacturer" data-merchant="pcbway.com" data-board="pcb-art"
                className={styles.primaryBtn}
                onClick={() => track("pcbcard_order_click", { fab: "pcbway", mode: activeInput.mode })}
              >
                Order from PCBWay
              </a>
              <a
                href="https://jlcpcb.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
                onClick={() => track("pcbcard_order_click", { fab: "jlcpcb", mode: activeInput.mode })}
              >
                Open JLCPCB (direct link)
              </a>
            </div>
            <p className={styles.disclosure}>
              Disclosure: The PCBWay button is a referral link (rel=&quot;sponsored nofollow&quot;); ShipAtoms may earn a credit when you place a first order, at no extra cost to you. JLCPCB is a direct non-affiliate link while our partner application is pending.
            </p>
          </div>
        </section>

        <section className={styles.controlsCard} aria-label="Board configuration">
          <div className={styles.fieldGroup}>
            {mode === "image" ? (
              <>
                <div className={styles.field}>
                  <label htmlFor="pcb-art-upload">Upload PNG, JPG, WebP or SVG (processed locally in your browser)</label>
                  <input
                    id="pcb-art-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  />
                </div>

                <div className={styles.field}>
                  <label>Or start from an original preset</label>
                  <div className={styles.presetRow}>
                    {(
                      [
                        ["wave", "Circuit Wave"],
                        ["lamp", "Backlit Lamp"],
                        ["coaster", "Hex Coaster"],
                        ["poster", "Gold Poster"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className={!uploadedName && preset === id ? `${styles.presetBtn} ${styles.presetBtnActive}` : styles.presetBtn}
                        onClick={() => applyPreset(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.twoCol}>
                  <div className={styles.field}>
                    <label htmlFor="board-size">Board size</label>
                    <FilterSelect
                      id="board-size"
                      label="Board size"
                      value={`${widthMm}x${heightMm}`}
                      options={Object.fromEntries(SIZE_PRESETS.map((s) => [`${s.w}x${s.h}`, s.label]))}
                      onSelect={(val) => {
                        const [w, h] = val.split("x").map(Number);
                        if (w && h) { setWidthMm(w); setHeightMm(h); }
                      }}
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor="board-shape">Outline shape</label>
                    <FilterSelect
                      id="board-shape"
                      label="Outline shape"
                      value={shape}
                      options={{
                        rounded: "Rounded rectangle",
                        standard: "Sharp rectangle",
                        hex: "Hexagon coaster",
                        synth: "Mini synth silhouette",
                        controller: "Controller silhouette",
                      }}
                      onSelect={(val) => setShape(val as BoardShape)}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="silk-t">Silkscreen highlight threshold ({silkThresh})</label>
                  <input id="silk-t" type="range" min={170} max={255} value={silkThresh} onChange={(e) => setSilkThresh(Number(e.target.value))} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="gold-t">Exposed gold / metal threshold ({goldThresh})</label>
                  <input id="gold-t" type="range" min={90} max={220} value={goldThresh} onChange={(e) => setGoldThresh(Number(e.target.value))} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="cu-t">Copper-under-mask threshold ({copperThresh})</label>
                  <input id="cu-t" type="range" min={25} max={155} value={copperThresh} onChange={(e) => setCopperThresh(Number(e.target.value))} />
                </div>
                {enableBacklit && (
                  <div className={styles.field}>
                    <label htmlFor="fr4-t">Backlit FR-4 window threshold ({fr4Thresh})</label>
                    <input id="fr4-t" type="range" min={5} max={75} value={fr4Thresh} onChange={(e) => setFr4Thresh(Number(e.target.value))} />
                  </div>
                )}

                <div className={styles.checkboxRow}>
                  <label>
                    <input type="checkbox" checked={enableBacklit} onChange={(e) => { setEnableBacklit(e.target.checked); if (!e.target.checked) setBacklitPreview(false); }} />
                    Backlit FR-4 windows
                  </label>
                  {enableBacklit && (
                    <label>
                      <input type="checkbox" checked={backlitPreview} onChange={(e) => setBacklitPreview(e.target.checked)} />
                      Simulate rear LED glow
                    </label>
                  )}
                  <label>
                    <input type="checkbox" checked={mountingHoles} onChange={(e) => setMountingHoles(e.target.checked)} />
                    M3 mounting holes
                  </label>
                  <label>
                    <input type="checkbox" checked={bottomCopperPour} onChange={(e) => setBottomCopperPour(e.target.checked)} />
                    Bottom GND copper pour
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className={styles.field}>
                  <label htmlFor="card-name">Name (rendered in exposed {finish === "enig" ? "ENIG gold" : "HASL"})</label>
                  <input id="card-name" type="text" maxLength={22} value={cardName} onChange={(e) => setCardName(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="card-title">Title / Role (silkscreen)</label>
                  <input id="card-title" type="text" maxLength={28} value={cardTitle} onChange={(e) => setCardTitle(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="card-links">Links or handle (up to 3 lines)</label>
                  <textarea id="card-links" rows={3} value={cardLinks} onChange={(e) => setCardLinks(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="card-qr">QR code URL (rendered in exposed gold)</label>
                  <input id="card-qr" type="url" maxLength={96} value={cardQrUrl} onChange={(e) => setCardQrUrl(e.target.value)} />
                </div>
                <div className={styles.field}>
                  <label htmlFor="card-shape">Card silhouette (85 x 55 mm)</label>
                  <FilterSelect
                    id="card-shape"
                    label="Card silhouette"
                    value={cardShape}
                    options={{
                      standard: "Standard credit card",
                      rounded: "Rounded card",
                      synth: "Mini synth silhouette",
                      controller: "Controller silhouette",
                    }}
                    onSelect={(val) => setCardShape(val as BoardShape)}
                  />
                </div>
                <div className={styles.checkboxRow}>
                  <label>
                    <input type="checkbox" checked={lanyardHole} onChange={(e) => setLanyardHole(e.target.checked)} />
                    Top lanyard / keychain hole (3.2 mm)
                  </label>
                </div>
              </>
            )}

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="mask-color">Soldermask color</label>
                <FilterSelect
                  id="mask-color"
                  label="Soldermask color"
                  value={maskColor}
                  options={Object.fromEntries(MASK_COLORS.map((c) => [c, MASK_PALETTE[c].label]))}
                  onSelect={(val) => setMaskColor(val as SolderMaskColor)}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="surface-finish">Surface finish</label>
                <FilterSelect
                  id="surface-finish"
                  label="Surface finish"
                  value={finish}
                  options={{
                    enig: "ENIG Gold (flat, tarnish-resistant)",
                    hasl: "Lead-Free HASL (silver, lowest cost)",
                  }}
                  onSelect={(val) => setFinish(val as SurfaceFinish)}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className={styles.infoGrid}>
        <section className={styles.infoCard}>
          <h2>What is inside the Gerber ZIP?</h2>
          <ul>
            <li><strong>F_Cu.gtl (Top Copper):</strong> Every exposed gold shape and raised copper-under-mask trace.</li>
            <li><strong>B_Cu.gbl (Bottom Copper):</strong> Solid backing copper pour with cutouts behind backlit FR-4 windows.</li>
            <li><strong>F_Mask.gts &amp; B_Mask.gbs (Soldermask Openings):</strong> Tells the factory where to leave copper bare for gold plating or expose bare FR-4 for LED backlighting.</li>
            <li><strong>F_Silkscreen.gto (Silkscreen):</strong> Crisp legend ink for bright highlights, borders and text.</li>
            <li><strong>Edge_Cuts.gm1 &amp; pcb-art.drl:</strong> The exact board silhouette and Excellon drill coordinates for mounting or lanyard holes.</li>
          </ul>
        </section>
        <section className={styles.infoCard}>
          <h2>Learn the craft before you order</h2>
          <ul>
            <li><a href="/guides/pcb-art">PCB Art Guide</a>: How the 5-layer PCB paint palette works, fab pricing and a gallery of real builds.</li>
            <li><a href="/guides/pcb-art/backlit-lamps">Backlit PCB Art Lamps</a>: Designing translucent FR-4 windows and choosing 0.8 mm vs 1.6 mm boards.</li>
            <li><a href="/guides/pcb-art/business-cards">PCB Business Cards</a>: Sizing, NFC antennas, QR contrast and ordering 10 to 50 cards.</li>
            <li><a href="/guides/pcb-art/kicad">How to Make PCB Art in KiCad</a>: Polygons vs GND nets, svg2shenzhen and Gerbolyze workflows.</li>
          </ul>
        </section>
      </div>

      <aside className={styles.sponsorBar}>
        <div>
          <h2>Sponsor this tool</h2>
          <p>Reach hardware builders exporting Gerbers and choosing a fab. Founding placements start at $49/month.</p>
        </div>
        <a href="/advertise" className={styles.secondaryBtn}>View sponsorship options</a>
      </aside>
    </div>
  );
}
