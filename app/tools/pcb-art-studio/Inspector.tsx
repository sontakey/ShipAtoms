"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterSelect } from "@/components/Filters";
import { ActionButton, ChoiceStrip } from "@/components/ShellKit";
import { MerchantLink } from "@/components/MerchantLink";
import PcbBoard3D from "@/components/PcbBoard3D";
import { PcbIcon as Icon } from "@/components/PcbIcon";
import {
  board,
  masks,
  presets,
  samples,
  slugs,
  templates,
  type Design,
} from "@/lib/pcb-art-studio/design";
import type { compose, Draft } from "@/lib/pcb-art-studio/artwork";
import {
  choices,
  cleanText,
  ranges,
  textLimits,
} from "@/lib/pcb-art-studio/share";
import { boardToSpec } from "@/lib/pcb-art-studio/surface";
import { track } from "@/lib/analytics";
import { settings } from "@/lib/pcb-art-studio/gerber";

type Preview = ReturnType<typeof compose>;
export type Change = (patch: Partial<Design>, group?: string) => void;
const layers = ["Mask", "Covered copper", "Metal", "Ink", "FR-4"];
export function LayerBalance({ b }: { b: Preview }) {
  const sum = b.counts.reduce((a, v) => a + v, 0);
  const color = [
    masks[b.d.mask as keyof typeof masks],
    "#547f71",
    b.d.finish === "ENIG Gold" ? "#e6ad54" : "#bbc7cc",
    b.d.mask === "White" ? "#202627" : "#fff",
    "#ffdd9b",
  ];
  return (
    <div className="pcbBalance">
      <div aria-hidden="true">
        {b.counts.map((n, i) => (
          <i key={i} style={{ background: color[i], flexGrow: n }} />
        ))}
      </div>
      <ul>
        {layers.map(
          (label, i) =>
            b.counts[i] > 0 && (
              <li key={label}>
                <i style={{ background: color[i] }} />
                {label} <span>{Math.round((b.counts[i] / sum) * 100)}%</span>
              </li>
            ),
        )}
      </ul>
    </div>
  );
}
function Preset({
  index,
  selected,
  select,
}: {
  index: number;
  selected: boolean;
  select: () => void;
}) {
  const [active, set] = useState(false);
  const d = presets[index],
    name = samples[d.sample];
  const spec = useMemo(
    () => (active ? boardToSpec(board(d)) : null),
    [active, d],
  );
  return (
    <button
      type="button"
      className="pcbPreset"
      aria-pressed={selected}
      onClick={select}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") set(true);
      }}
      onPointerLeave={() => set(false)}
      onPointerDown={() => set(true)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
    >
      <span className="pcbTileArt">
        <PcbBoard3D
          mode="card"
          spec={spec}
          active={active}
          posterSrc={"/pcb-art/cards/" + slugs[index] + "-small.webp"}
          posterAlt=""
        />
      </span>
      <span className="pcbTileLabel">
        {name} <small>{templates[index]}</small>
      </span>
      {selected && (
        <span className="pcbSelected">
          <Icon name="check" size={14} />
        </span>
      )}
    </button>
  );
}

export function ArtPanel({
  draft,
  replace,
  upload,
  loading,
}: {
  draft: Draft;
  replace: (draft: Draft) => void;
  upload: (file: File) => void;
  loading: boolean;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <>
      <h2>Start with art</h2>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        ref={file}
        hidden
        onChange={(e) => {
          const item = e.target.files?.[0];
          if (item) upload(item);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className="pcbUpload"
        data-drag={drag}
        onClick={() => file.current?.click()}
        disabled={loading}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (e.dataTransfer.files[0]) upload(e.dataTransfer.files[0]);
        }}
      >
        <span>
          <Icon name="upload" size={21} />
        </span>
        <span>
          {loading
            ? "Reading image..."
            : draft.art
              ? "Replace your image"
              : "Upload your artwork"}
          <small>SVG, PNG, JPG or WebP · up to 12 MB</small>
        </span>
      </button>
      {draft.art && (
        <p className="pcbNote">
          New uploads stay on this device until you create a remix link.
        </p>
      )}
      <h3>Remix a starter</h3>
      <div className="pcbGallery">
        {presets.map((d, i) => (
          <Preset
            key={i}
            index={i}
            selected={
              !draft.art &&
              draft.design.sample === d.sample &&
              draft.design.template === i
            }
            select={() => {
              replace({ design: d });
              track("studio_template_select", { template: templates[i] });
            }}
          />
        ))}
      </div>
      <label className="pcbField">
        More patterns
        <FilterSelect
          label="More patterns"
          options={{
            none: "Choose a pattern",
            ...Object.fromEntries(
              samples.slice(0, 4).map((v, i) => [String(i), v]),
            ),
          }}
          value={
            !draft.art && draft.design.sample < 4
              ? String(draft.design.sample)
              : "none"
          }
          onSelect={(value) => {
            if (value !== "none")
              replace({ design: { ...draft.design, sample: +value } });
          }}
        />
      </label>
    </>
  );
}

type Options = { d: Design; change: Change; commit: () => void };
function controls({ d, change, commit }: Options) {
  function range(k: keyof typeof ranges, label: string, unit = "") {
    const [min, max] = ranges[k];
    return (
      <label className="pcbRange">
        <span>
          {label}
          <output>
            {d[k]}
            {unit}
          </output>
        </span>
        <input
          type="range"
          value={d[k]}
          aria-label={label}
          min={min}
          max={max}
          onChange={(e) => change({ [k]: +e.target.value }, k)}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
        />
      </label>
    );
  }
  function check(k: keyof Design, label: string) {
    return (
      <label className="pcbSwitch">
        <span>{label}</span>
        <input
          type="checkbox"
          checked={!!d[k]}
          onChange={(e) => change({ [k]: e.target.checked })}
        />
      </label>
    );
  }
  function choice(k: keyof typeof choices, label: string) {
    return (
      <label className="pcbField">
        {label}
        <FilterSelect
          label={label}
          options={choices[k]}
          value={d[k]}
          onSelect={(v) => change({ [k]: v })}
        />
      </label>
    );
  }
  function field(k: keyof typeof textLimits, label: string) {
    const props = {
      maxLength: textLimits[k],
      value: d[k],
      onBlur: commit,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change({ [k]: cleanText(e.target.value) }, k),
    };
    return (
      <label className="pcbField">
        {label}
        {k === "lines" ? (
          <textarea rows={2} {...props} />
        ) : (
          <input type="text" {...props} />
        )}
      </label>
    );
  }
  return { range, check, choice, field };
}
export function StylePanel(props: Options & { b?: Preview }) {
  const { d, change, b } = props,
    { range, check } = controls(props);
  return (
    <>
      <h2>Shape the light</h2>
      <p className="pcbNote">
        Dark tones stay under the mask. Brighter tones reveal metal, then ink or
        translucent fiberglass.
      </p>
      {b && <LayerBalance b={b} />}
      <h3>Tonal layers</h3>
      <ChoiceStrip
        label="Tonal layers"
        items={["2 tones", "3 tones", "4 tones"]}
        value={d.bands - 2}
        onChange={(i) => change({ bands: i + 2 })}
      />
      {range("low", "Mask cutoff")}
      {d.bands === 4 && range("mid", "Covered copper cutoff")}
      {d.bands >= 3 && range("high", "Highlight cutoff")}
      {check("invert", "Invert brightness")}
      {d.bands >= 3 && check("windows", "Turn highlights into FR-4 windows")}
      {d.bands >= 3 && d.windows && check("light", "Simulate a warm backlight")}
      <h3>Image fit</h3>
      <ChoiceStrip
        label="Image fit"
        items={choices.fit}
        value={choices.fit.indexOf(d.fit)}
        onChange={(i) => change({ fit: choices.fit[i] })}
      />
      {range("scale", "Scale", "%")}
    </>
  );
}

export function BoardPanel(props: Options) {
  const { d, change } = props,
    { range, check, choice, field } = controls(props);
  const t = d.template,
    thicknesses = [0.8, 1, 1.6];
  return (
    <>
      <h2>Build your board</h2>
      <label className="pcbField">
        Board shape
        <FilterSelect
          label="Board shape"
          options={Object.fromEntries(templates.map((n, i) => [i, n]))}
          value={String(t)}
          onSelect={(v) => {
            const template = +v;
            change({
              template,
              thin: presets[template].thin,
              ...(template === 4 ? { windows: true, light: true } : {}),
            });
            track("studio_template_select", { template: templates[template] });
          }}
        />
      </label>
      <h3>FR-4 thickness</h3>
      <ChoiceStrip
        label="FR-4 thickness"
        items={thicknesses.map((n) => n.toFixed(1) + " mm")}
        value={thicknesses.indexOf(d.thin)}
        onChange={(i) => change({ thin: thicknesses[i] })}
      />
      {t === 0 && check("hole", "3.2 mm lanyard hole")}
      {t === 1 && (
        <>
          {check("chamfer", "Chamfer top corners")}
          {check("sao", "Add six plated SAO pads")}
          <p className="pcbNote">
            14 × 3.2 mm lanyard slot. The optional 2 × 3 header has 1 mm drills
            on a 2.54 mm pitch. Pin 1 is marked. No power or data routing.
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
          <p className="pcbNote">
            Four 3.2 mm mounting holes, 6.5 mm from each edge.
          </p>
        </>
      )}
      {t === 4 && check("stand", "Leave 10 mm clear for a stand")}
      {check("bites", "Mouse-bite perforations")}
      {d.bites && (
        <p className="pcbNote">
          Routed notches flank two rows of 0.5 mm non-plated holes. Confirm tab
          placement with your fabricator.
        </p>
      )}
      {check("mark", "Made at ShipAtoms · back silk")}
      {choice("shape", "Metal accent")}
      <h3>Silkscreen text</h3>
      {field("title", "Title")}
      {field("subtitle", "Subtitle")}
      {field("lines", "Extra lines")}
      {(d.title || d.subtitle || d.lines) && (
        <>
          <p className="pcbNote">
            A 0.6 mm border of plain mask keeps the lettering clear.
          </p>
          {range("x", "Horizontal", "%")}
          {range("y", "Baseline", "%")}
          {range("size", "Type size", " mm")}
        </>
      )}
      <h3>QR code</h3>
      {field("qr", "URL or text")}
      {d.qr && (
        <>
          {range("qrSize", "Maximum side", " mm")}
          {choice("corner", "Placement")}
          <p className="pcbNote">
            Four clear modules surround the code. Scan a proof before ordering.
          </p>
        </>
      )}
    </>
  );
}

export function FinishPanel({ d, change }: Options) {
  return (
    <>
      <h2>Choose the finish</h2>
      <h3>Soldermask</h3>
      <div className="pcbMasks" role="group" aria-label="Soldermask">
        {Object.entries(masks).map(([name, hex]) => (
          <button
            type="button"
            key={name}
            className="pcbMask"
            aria-pressed={name === d.mask}
            onClick={() => change({ mask: name })}
          >
            <span
              style={{ backgroundColor: hex }}
              data-matte={name === "Matte Black"}
            />
            {name}
            {name === d.mask && <Icon name="check" size={15} />}
          </button>
        ))}
      </div>
      <h3>Exposed metal</h3>
      <div role="group" aria-label="Metal finish" className="pcbFinishes">
        {choices.finish.map((name, i) => (
          <button
            className="pcbMetal"
            type="button"
            key={name}
            onClick={() => change({ finish: name })}
            aria-pressed={name === d.finish}
          >
            <i data-metal={i} />
            <span>
              {i ? "HASL Silver" : "ENIG Gold"}
              <small>
                {i
                  ? "Lead-free solder with a softly rippled shine."
                  : "Thin gold over nickel for sharp, reflective details."}
              </small>
            </span>
            {name === d.finish && <Icon name="check" />}
          </button>
        ))}
      </div>
      <p className="pcbNote">
        {d.mask === "White" ? "Black" : "White"} silkscreen.{" "}
        {d.mask === "White" && d.finish === "Lead-free HASL Silver"
          ? "Silver can blend into white mask. Tilt the board to check contrast."
          : "Colors and reflectivity vary by fabricator."}
      </p>
    </>
  );
}

function proof(n: number) {
  return Number.isFinite(n) ? n.toFixed(2) + " mm" : "None";
}
export function OrderPanel({
  b,
  share,
  download,
  busy,
  stale,
}: {
  b?: Preview;
  share: () => void;
  download: () => void;
  busy: boolean;
  stale: boolean;
}) {
  const [copied, setCopied] = useState("");
  useEffect(() => setCopied(""), [b]);
  if (!b || stale) return <p role="status">Preparing your board...</p>;
  const template = templates[b.d.template];
  return (
    <>
      <h2>Share &amp; order</h2>
      <ActionButton className="pcbWide" onClick={share}>
        <Icon name="share" />
        Share a remix link or PNG
      </ActionButton>
      <h3>Fabrication checks</h3>
      <div className="pcbProof">
        <strong>
          {b.errors.length ? "Fix before export" : "Geometry passed"}
        </strong>
        {b.errors.map((e) => (
          <p key={e} className="pcbError">
            {e}
          </p>
        ))}
        {b.warnings.map((w) => (
          <p key={w}>{w}</p>
        ))}
        <dl>
          {[
            ["Minimum copper", b.copper],
            ["Minimum ink", b.silk],
            ["Edge clearance", b.clearance],
            ["Smallest drill", b.minDrill],
            ["Smallest text", b.min],
          ].map(([label, n]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{proof(+n)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ActionButton
        primary
        className="pcbWide"
        onClick={download}
        disabled={stale || !!b.errors.length || busy}
      >
        <Icon name="download" />
        {busy ? "Checking every layer..." : "Download Gerber ZIP"}
      </ActionButton>
      <p className="pcbNote">
        The ZIP is parsed and plotted before download. Inspect diagonal
        contacts, mask slivers, drill plating and registration in the fab
        viewer.
      </p>
      <details id="order">
        <summary>Order this board</summary>
        <p>
          Upload the ZIP to your fabricator. Match the settings below and
          approve the preview before paying.
        </p>
        <p className="pcbJob">{settings(b)}</p>
        <ActionButton
          className="pcbWide"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(settings(b));
              setCopied("Settings copied.");
            } catch {
              setCopied("Select the settings above to copy manually.");
            }
          }}
        >
          <Icon name="copy" />
          Copy fab settings
        </ActionButton>
        {copied && <p role="status">{copied}</p>}
        {[
          ["PCBWay", "https://pcbway.com/g/UEB5kp"],
          ["Elecrow", "https://www.elecrow.com/pcb-manufacturing.html"],
          ["JLCPCB", "https://cart.jlcpcb.com/quote"],
          ["OSH Park", "https://oshpark.com/"],
        ].map(([fab, href]) => (
          <div
            key={fab}
            className="pcbFab"
            onClick={(e) => {
              if ((e.target as Element).closest("a"))
                track("studio_order_click", { fab, template });
            }}
          >
            <MerchantLink name={fab} href={href}>
              {fab}
              <Icon name="external" size={16} />
            </MerchantLink>
          </div>
        ))}
        <p>
          Check current color, thickness and finish options. OSH Park offers a
          limited set. For backlighting, request translucent FR-4 and test a
          sample.
        </p>
      </details>
    </>
  );
}
