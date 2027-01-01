"use client";
import { useEffect, useState, useRef } from "react";
import { FilterSelect } from "@/components/Filters";
import dynamic from "next/dynamic";
import {
  initial,
  templates,
  masks,
  samples,
  type Design,
} from "@/lib/pcb-art-studio/design";
import { compose, paint } from "@/lib/pcb-art-studio/render";
import { archive, settings } from "@/lib/pcb-art-studio/gerber";
import { track } from "@/lib/analytics";
import { MerchantLink } from "@/components/MerchantLink";
const Tilt = dynamic(() => import("./Tilt"), {
  ssr: false,
  loading: () => <p>Preparing lighting...</p>,
});
const ENABLE_PRO_TEMPLATES = false,
  key = "pcb-studio-v1";
const ranges = {
  template: [0, 4],
  sample: [0, 3],
  diameter: [90, 100],
  width: [50, 200],
  height: [50, 200],
  scale: [25, 200],
  x: [0, 100],
  y: [0, 100],
  size: [1, 16],
  qrSize: [10, 40],
  bands: [2, 4],
  low: [0, 255],
  mid: [0, 255],
  high: [0, 255],
};
const choices = {
  mask: Object.keys(masks),
  finish: ["ENIG Gold", "Lead-free HASL Silver"],
  corner: ["Bottom right", "Bottom left", "Top right", "Top left"],
  fit: ["Contain", "Cover"],
  shape: ["None", "Frame", "Corners", "Circle", "Line"],
};
function restore(source: string) {
  const data = JSON.parse(source),
    d = { ...initial };
  for (const k of Object.keys(d) as (keyof Design)[]) {
    const v = data[k];
    if (typeof v !== typeof d[k]) continue;
    if (k in ranges) {
      const [min, max] = ranges[k as keyof typeof ranges];
      if (!Number.isInteger(v) || v < min || v > max) continue;
    }
    if (k in choices && !choices[k as keyof typeof choices].includes(v))
      continue;
    if (k === "thin" && ![0.8, 1].includes(v)) continue;
    Object.assign(d, { [k]: typeof v === "string" ? v.slice(0, 300) : v });
  }
  return d;
}
type Preview = {
  b: ReturnType<typeof compose>;
  canvas: HTMLCanvasElement;
  map: HTMLCanvasElement;
};
export default function Studio() {
  const [d, set] = useState(initial),
    [ready, start] = useState(false),
    [view, show] = useState<Preview>(),
    [tilt, toggle] = useState(false),
    [img, upload] = useState<HTMLImageElement>(),
    [message, say] = useState("");
  const surface = useRef<HTMLDivElement>(null);
  const change = (patch: Partial<Design>) => {
    set((old) => ({ ...old, ...patch }));
    say("");
  };
  useEffect(() => {
    try {
      const raw = location.hash.startsWith("#board=")
        ? decodeURIComponent(location.hash.slice(7))
        : localStorage.getItem(key);
      if (raw) set(restore(raw));
      // Consume imported settings once so reloads resume subsequent edits.
      if (location.hash.startsWith("#board="))
        history.replaceState(
          history.state,
          "",
          location.pathname + location.search,
        );
    } catch {
      say("Could not restore saved settings.");
    }
    start(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(d));
    } catch {
      say("Local storage unavailable. Copy a link to save settings.");
    }
    const frame = requestAnimationFrame(() => {
      const b = compose(d, img);
      show({ b, ...paint(b) });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready, d, img]);
  useEffect(() => {
    if (view && !tilt) surface.current?.replaceChildren(view.canvas);
  }, [view, tilt]);
  const b = view?.b,
    t = d.template,
    template = templates[t];
  function range(k: keyof typeof ranges, label: string, unit = "") {
    const [min, max] = ranges[k];
    return (
      <label>
        {label}{" "}
        <output>
          {d[k]}
          {unit}
        </output>
        <input
          type="range"
          min={min}
          max={max}
          value={d[k]}
          onChange={(e) => change({ [k]: +e.target.value })}
        />
      </label>
    );
  }
  function select(k: keyof typeof choices, label: string) {
    return (
      <label>
        {label}
        <FilterSelect
          label={label}
          value={d[k]}
          options={choices[k]}
          onSelect={(v) => change({ [k]: v })}
        />
      </label>
    );
  }
  function check(k: keyof Design, label: string) {
    return (
      <label>
        <input
          type="checkbox"
          checked={!!d[k]}
          onChange={(e) => change({ [k]: e.target.checked })}
        />
        {label}
      </label>
    );
  }
  function field(k: "title" | "subtitle" | "qr", label: string) {
    return (
      <label>
        {label}
        <input
          type="text"
          maxLength={300}
          value={d[k]}
          onChange={(e) => change({ [k]: e.target.value })}
        />
      </label>
    );
  }
  function download() {
    if (!b || b.d !== d || b.errors.length) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([new Uint8Array(archive(b))], { type: "application/zip" }),
    );
    a.download =
      "shipatoms-" + template.toLowerCase().replaceAll(" ", "-") + ".zip";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    track("studio_export", { template, mask_color: d.mask, finish: d.finish });
  }
  async function share() {
    const link =
      location.origin +
      location.pathname +
      "#board=" +
      encodeURIComponent(JSON.stringify(d));
    try {
      await navigator.clipboard.writeText(link);
      say("Link copied. Anyone with it can read the text and QR value.");
      track("studio_share", { template, method: "clipboard" });
    } catch {
      prompt("Copy this design link", link);
    }
  }
  return (
    <div className="pcbApp">
      <div className="pcbTabs">
        {templates.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === t}
            onClick={() => {
              change({
                template: i,
                windows: i === 4,
                light: false,
                sample: [0, 2, 1, 0, 3][i],
              });
              track("studio_template_select", { template: name });
            }}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              {i === 2 ? (
                <circle cx="14" cy="14" r="11" />
              ) : (
                <rect
                  x={i === 0 ? 2 : 5}
                  y={i === 0 ? 6 : 3}
                  width={i === 0 ? 24 : 18}
                  height={i === 0 ? 16 : 22}
                  rx="3"
                />
              )}
              <path
                d={
                  [
                    "M6 12h9M6 16h5",
                    "M11 7h6M9 18l4-5 5 5",
                    "M14 8v12M8 14h12",
                    "M8 7h1m10 0h1M8 21h1m10 0h1",
                    "M9 17l4-6 6 6M9 21h10",
                  ][i]
                }
              />
            </svg>
            {name}
          </button>
        ))}
      </div>
      <div className="pcbGrid">
        <div className="pcbOutput">
          <div className="pcbStage">
            <div className="pcbRow">
              <strong>
                {b && b.w + " × " + b.h + " × " + b.thickness + " mm"}
              </strong>
              <button onClick={() => toggle(!tilt)}>
                {tilt ? "Return to 2D" : "3D preview"}
              </button>
            </div>
            <div className="pcbCanvas">
              {tilt && view ? <Tilt {...view} /> : <div ref={surface} />}
            </div>
            <div className="pcbRow">
              <span>
                {d.mask} / {d.finish}
              </span>
              {tilt ? "Drag to tilt" : <a href="#layers">How layers work</a>}
            </div>
          </div>
          {b && (
            <div className="pcbLegend">
              {["Mask", "Under mask", "Exposed", "Ink", "FR-4"].map(
                (label, i) => (
                  <span key={label}>
                    <i
                      style={{
                        background: [
                          masks[d.mask as keyof typeof masks],
                          "#738781",
                          d.finish === "ENIG Gold" ? "#e6ae54" : "#bec6cf",
                          d.mask === "White" ? "#131b17" : "#fff",
                          "#cdac77",
                        ][i],
                      }}
                    />
                    {label}{" "}
                    {Math.round(
                      (100 * b.counts[i]) / b.counts.reduce((a, v) => a + v, 0),
                    )}
                    %
                  </span>
                ),
              )}
            </div>
          )}
          {t === 4 && check("light", "Simulate Rear LED Backlight")}
          <div className="pcbRow">
            <button
              className="pcbPrimary"
              disabled={!b || b.d !== d || !!b.errors.length}
              onClick={download}
            >
              Download Gerber ZIP
            </button>
            <button onClick={share}>Copy share link</button>
            <a
              href="#order"
              onClick={() =>
                document
                  .querySelector("details#order")
                  ?.setAttribute("open", "")
              }
            >
              Order this board
            </a>
          </div>
          <div role="status">{message}</div>
          {img && (
            <p>
              Uploaded artwork stays in this tab. Links and autosave retain
              settings and the selected fallback sample only.
            </p>
          )}
          {b && (
            <div className="pcbChecks" aria-live="polite">
              <h2>
                {b.errors.length
                  ? "Fix before export"
                  : b.warnings.length
                    ? "Review warnings"
                    : "Geometry passed"}
              </h2>
              {b.errors.map((e) => (
                <p key={e} className="pcbError">
                  {e}
                </p>
              ))}
              {b.warnings.map((e) => (
                <p key={e}>Advisory · {e}</p>
              ))}
              <p>
                Minimum solid runs · copper{" "}
                {Number.isFinite(b.copper)
                  ? b.copper.toFixed(2) + " mm"
                  : "absent"}
                , silk{" "}
                {Number.isFinite(b.silk) ? b.silk.toFixed(2) + " mm" : "absent"}{" "}
                (minimum 0.15 mm / 6 mil).{" "}
                {isFinite(b.min) &&
                  "Smallest text " +
                    b.min.toFixed(2) +
                    " mm (minimum 0.80 mm)."}{" "}
                Edge clearance ≥{" "}
                {isFinite(b.clearance) ? b.clearance.toFixed(2) : "–"} mm (0.30
                required, 0.50 preferred).{" "}
                {b.holes.length
                  ? "Smallest drill " +
                    b.minDrill.toFixed(2) +
                    " mm (minimum 0.30)."
                  : "No drills."}
              </p>
              <p>
                Check thin gaps, diagonal contacts and mask slivers in the fab
                viewer.{" "}
                {d.mask === "Matte Black" &&
                  d.finish === "ENIG Gold" &&
                  "Matte black with ENIG may cost extra and take longer."}
              </p>
            </div>
          )}
        </div>
        <aside>
          <h2>Artwork</h2>
          <p>
            Dark pixels become mask. Brighter pixels reveal copper, then ink or
            translucent glass. Adjust the cutoffs under Layer mapping.
          </p>
          <label>
            Original sample
            <FilterSelect
              label="Original sample"
              value={img ? "upload" : String(d.sample)}
              options={{
                ...Object.fromEntries(samples.map((v, i) => [i, v])),
                ...(img ? { upload: "Uploaded image" } : {}),
              }}
              onSelect={(v) => {
                upload(undefined);
                change({ sample: +v });
              }}
            />
          </label>
          <label>
            PNG, JPG, WebP or SVG
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = "";
                const image = new Image(),
                  url = URL.createObjectURL(file);
                try {
                  image.src = url;
                  await image.decode();
                  if (!image.width) throw Error();
                  upload(image);
                  change({});
                } catch {
                  say("Image unreadable. Try a PNG export.");
                } finally {
                  URL.revokeObjectURL(url);
                }
              }}
            />
          </label>
          {select("mask", "Soldermask")}
          {select("finish", "Surface finish")}
          <details open>
            <summary>Board geometry</summary>
            {!t && (
              <>
                <label>
                  Thickness
                  <FilterSelect
                    label="Thickness"
                    value={String(d.thin)}
                    options={{
                      "0.8": "0.8 mm · sleek, recommended",
                      "1": "1.0 mm",
                    }}
                    onSelect={(v) => change({ thin: +v })}
                  />
                </label>
                {check("hole", "3.2 mm lanyard hole")}
                <p>
                  3 mm corner radius. Confirm 0.8 mm with JLCPCB, PCBWay,
                  Elecrow or OSH Park’s 2 oz service.
                </p>
              </>
            )}
            {t === 1 && (
              <>
                {check("chamfer", "Chamfer top corners")}
                {check("sao", "SAO v1.69bis footprint")}
                <p>
                  14 × 3.2 mm slot. Optional 2 × 3 header, 2.54 mm pitch, 1 mm
                  plated drills. Dot marks pin 1. Mechanical footprint only, no
                  power or data.
                </p>
              </>
            )}
            {t === 2 && (
              <>
                {range("diameter", "Diameter", " mm")}
                {check("ring", "Metal border ring")}
              </>
            )}
            {t === 3 && (
              <>
                {range("width", "Width", " mm")}
                {range("height", "Height", " mm")}
                <p>Four M3 holes, 3.2 mm drills inset 6.5 mm.</p>
              </>
            )}
            {t === 4 && (
              <>
                {check("stand", "Reserve 10 mm for stand")}
                <p>
                  Slide the lower edge into a USB LED wood or acrylic base. Warm
                  LEDs soften the amber glass. Cool LEDs bring out fine skyline
                  details.
                </p>
              </>
            )}
          </details>
          <details>
            <summary>Layer mapping</summary>
            {range("bands", "Tonal bands")}
            {range("low", "Mask cutoff")}
            {d.bands === 4 && range("mid", "Covered copper cutoff")}
            {d.bands >= 3 && range("high", "Highlight cutoff")}
            {d.bands >= 3 &&
              check("windows", "Clear both faces for backlit highlights")}
            {check("invert", "Invert brightness")}
            {range("scale", "Scale", "%")}
            {img && select("fit", "Image fit")}
          </details>
          <details>
            <summary>Text and shapes</summary>
            {field("title", "Title")}
            {field("subtitle", "Subtitle")}
            <label>
              Custom lines
              <textarea
                value={d.lines}
                maxLength={300}
                onChange={(e) => change({ lines: e.target.value })}
              />
            </label>
            {range("x", "Horizontal", "%")}
            {range("y", "Baseline", "%")}
            {range("size", "Type size", " mm")}
            {select("shape", "Metal accent")}
          </details>
          <details>
            <summary>QR code</summary>
            {field("qr", "URL or text")}
            {range("qrSize", "Maximum side", " mm")}
            {select("corner", "Placement")}
            <p>
              Four clear modules surround the code. White boards use black ink.
            </p>
          </details>
          {ENABLE_PRO_TEMPLATES && <p>Pro templates</p>}
        </aside>
      </div>
      <div id="materials">
        <a href="#layers">Learn about the five physical layers</a>
      </div>
      {b && (
        <details id="order">
          <summary>Order this board</summary>
          <h3>1. Download the checked ZIP</h3>
          <button disabled={!!b.errors.length || b.d !== d} onClick={download}>
            Download Gerber ZIP
          </button>
          <h3>2. Open a fab and upload the ZIP</h3>
          <p>
            Estimated pricing as of Jan 2027 — confirm exact quote on fab upload
          </p>
          <p>
            Starting estimates for five 2-layer boards up to 100 × 100 mm, plus
            shipping unless noted.{" "}
            {Math.max(b.w, b.h) > 100 &&
              "This panel needs a larger-board quote."}
          </p>
          {[
            [
              "PCBWay",
              "https://pcbway.com/g/UEB5kp",
              "From $5 HASL or $21–25 ENIG.",
            ],
            [
              "Elecrow",
              "https://www.elecrow.com/pcb-manufacturing.html",
              "From $4.90 HASL. ENIG and color options extra.",
            ],
            [
              "JLCPCB",
              "https://cart.jlcpcb.com/quote",
              "From $2 HASL. Add about $16.60 for ENIG.",
            ],
            [
              "OSH Park",
              "https://oshpark.com/",
              "About $" +
                ((5 * b.w * b.h) / 645.16).toFixed(2) +
                " for three at $5 per square inch of bounding box. ENIG and worldwide shipping included. Purple or After Dark black FR-4 with clear mask only. Check thickness and service pricing.",
            ],
          ].map(([fab, href, note]) => (
            <p key={fab}>
              <span
                onClick={() => track("studio_order_click", { fab, template })}
              >
                <MerchantLink name={fab} href={href}>
                  {fab}
                </MerchantLink>
              </span>{" "}
              {note}
            </p>
          ))}
          <h3>3. Apply these settings</h3>
          <p>{settings(b)}</p>
          <p>
            Confirm plating, slot placement and layer alignment before approval.
            PCBWay and JLCPCB partner APIs require approval. Direct ZIP upload
            is the fastest reliable route without a partner account.
          </p>
        </details>
      )}
    </div>
  );
}
