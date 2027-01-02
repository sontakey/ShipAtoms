"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { FilterSelect } from "@/components/Filters";
import { ActionLink, ChoiceStrip } from "@/components/ShellKit";
import PcbBoard3D from "@/components/PcbBoard3D";
import { PcbIcon as Icon } from "@/components/PcbIcon";
import {
  formatName,
  masks,
  presets,
  starterPresets,
  starterPosters,
  samples,
  geometry,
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
import {
  templateFor,
  emptyPersonalization,
} from "@/lib/pcb-art-studio/templates";
import { previewQueue, type PreviewFrame } from "@/lib/pcb-art-studio/preview";
import type { PlacementReview } from "@/lib/pcb-art-studio/dfm";
import { Personalize } from "./Personalize";
import { marketPath, badgePath } from "@/lib/pcb-art-studio/originals";
import { fabs, type Fab } from "@/lib/pcb-art-studio/fabricators";
import { track } from "@/lib/analytics";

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
  const d = starterPresets[index],
    template = templateFor(d);
  const name = template?.name ?? samples[d.sample];
  const [frame, setFrame] = useState<PreviewFrame>();
  useEffect(() => {
    if (!active) return;
    const queue = previewQueue();
    const timer = setTimeout(
      () => queue.request({ design: d }, "card", setFrame, () => {}),
      130,
    );
    return () => {
      clearTimeout(timer);
      queue.dispose();
      setFrame(undefined);
    };
  }, [active, d]);
  const spec = useMemo(
    () => (frame ? { ...boardToSpec(frame.b), prepared: frame.maps } : null),
    [frame],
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
      onPointerDown={(e) => {
        if (e.pointerType === "mouse") set(true);
      }}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
    >
      <span className="pcbTileArt">
        <PcbBoard3D
          mode="card"
          spec={spec}
          active={active}
          posterSrc={"/pcb-art/cards/" + starterPosters[index] + "-small.webp"}
          posterAlt=""
        />
      </span>
      <span className="pcbTileLabel">
        {name} <small>{formatName(d)}</small>
      </span>
      {selected && (
        <span className="pcbSelected">
          <Icon name="check" size={14} />
        </span>
      )}
    </button>
  );
}

type UploadProps = {
  draft: Draft;
  upload: (file: File) => void;
  loading: boolean;
};
function Upload({ draft, upload, loading }: UploadProps) {
  const file = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <>
      <input
        type="file"
        accept="image/*"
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
          <small>
            <span className="pcbDesktopHint">SVG, PNG, JPG or WebP</span>
            <span className="pcbPhoneHint">Photos or SVG</span> · up to 12 MB
          </small>
        </span>
      </button>
      {draft.art && (
        <p className="pcbNote">
          New uploads stay on this device until you create a remix link.
        </p>
      )}
    </>
  );
}

export function StartPanel(
  props: UploadProps & { replace: (draft: Draft) => void },
) {
  const { draft, replace } = props;
  const selected = templateFor(draft.design);
  const [collection, select] = useState(
    selected?.zodiac && !selected.feature ? 1 : 0,
  );
  const entries = starterPresets
    .map((d, i) => ({ d, i, spec: templateFor(d) }))
    .filter(({ spec }) => {
      if (collection === 2) return !spec;
      if (collection === 1) return !!spec?.zodiac;
      return spec && (!spec.zodiac || spec.feature);
    })
    .sort(
      (a, b) => (a.spec?.feature ?? Infinity) - (b.spec?.feature ?? Infinity),
    );
  return (
    <>
      <h2>Choose your artwork</h2>
      <Upload {...props} />
      <div className="pcbRow pcbOriginals">
        <h3>Studio starters</h3>
        <ActionLink href={marketPath}>
          Marketplace <Icon name="arrow" size={16} />
        </ActionLink>
      </div>
      <ChoiceStrip
        label="Starter collection"
        items={["Personalize", "Zodiac", "Classic"]}
        value={collection}
        onChange={select}
      />
      <div className="pcbGallery">
        {entries.map(({ d, i }) => (
          <Preset
            key={i}
            index={i}
            selected={
              !draft.art &&
              draft.design.templateId === d.templateId &&
              draft.design.sample === d.sample &&
              draft.design.template === d.template
            }
            select={() => {
              replace({ design: d });
              track("studio_template_select", {
                template: formatName(d),
              });
            }}
          />
        ))}
      </div>
      <ActionLink className="pcbWide" href={badgePath}>
        Badges for your event <Icon name="arrow" size={16} />
      </ActionLink>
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
            !draft.art && !draft.design.templateId && draft.design.sample < 4
              ? String(draft.design.sample)
              : "none"
          }
          onSelect={(value) => {
            if (value !== "none")
              replace({
                design: {
                  ...draft.design,
                  ...emptyPersonalization,
                  sample: +value,
                },
              });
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
export function ArtPanel(
  props: Options &
    UploadProps & {
      rear: boolean;
      face: (rear: boolean) => void;
      review?: PlacementReview;
    },
) {
  const { d, change, draft } = props;
  const { range, field, choice } = controls(props);
  return (
    <>
      <Personalize {...props} />
      {!props.rear && !d.templateId && (
        <>
          <Upload {...props} />
          <h3>Image fit</h3>
          <ChoiceStrip
            label="Image fit"
            items={choices.fit}
            value={choices.fit.indexOf(d.fit)}
            onChange={(i) => change({ fit: choices.fit[i] })}
          />
          {range("scale", "Scale", "%")}
          {draft.art && (
            <>
              {range("cropX", "Pan across", "%")}
              {range("cropY", "Pan down", "%")}
            </>
          )}
          {range("contrast", "Contrast", "%")}
          <h3>Engraving</h3>
          <ChoiceStrip
            label="Engraving"
            items={choices.engraving}
            value={choices.engraving.indexOf(d.engraving)}
            onChange={(index) =>
              change({ engraving: choices.engraving[index] })
            }
          />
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
                Four clear modules surround the code. Scan a proof before
                ordering.
              </p>
            </>
          )}
        </>
      )}
    </>
  );
}

const looks = [
  { name: "Midnight", mask: "Matte Black", bands: 4, windows: false },
  { name: "Forest", mask: "Green", bands: 3, windows: false },
  { name: "Lantern", mask: "Blue", bands: 4, windows: true },
];
export function StylePanel(props: Options & { b?: Preview }) {
  const { d, change, b } = props,
    { range, check } = controls(props);
  return (
    <>
      <h2>Choose a palette</h2>
      {!d.templateId && (
        <>
          <h3>Style presets</h3>
          <ChoiceStrip
            label="Style presets"
            items={looks.map((look) => look.name)}
            value={looks.findIndex(
              (look) =>
                look.mask === d.mask &&
                look.bands === d.bands &&
                look.windows === d.windows &&
                d.low === 55 &&
                d.mid === 130 &&
                d.high === 215 &&
                !d.invert,
            )}
            onChange={(index) => {
              const { mask, bands, windows } = looks[index];
              change({
                mask,
                bands,
                windows,
                light: windows,
                invert: false,
                low: 55,
                mid: 130,
                high: 215,
              });
            }}
          />
        </>
      )}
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
      <p className="pcbNote">
        {
          (
            {
              Black:
                "Glossy black makes metal stand out and hides most of the copper beneath it.",
              "Matte Black":
                "A matte surface softens reflections. Fine traces beneath the black coating can disappear.",
              White:
                "White reflects more light. It pairs well with black lettering, but silver details can fade into it.",
              Green:
                "Green often lets you see the copper underneath as a second, lighter shade.",
              Blue: "Blue gives warm gold a cool background. Darker shades can hide covered traces.",
              Red: "Red warms up gold reflections. Silver gives the artwork a sharper contrast.",
              Purple:
                "Purple contrasts with gold and white ink. The shade changes with the shop and the batch.",
            } as Record<string, string>
          )[d.mask]
        }
      </p>
      {!d.templateId && (
        <>
          <h3>Highlights</h3>
          <ChoiceStrip
            label="Highlight material"
            items={["Metal", "Silkscreen", "Windows"]}
            value={d.bands === 2 ? 0 : d.windows ? 2 : 1}
            onChange={(i) =>
              change({
                bands: i === 0 ? 2 : Math.max(3, d.bands),
                windows: i === 2,
                light: i === 2,
              })
            }
          />
        </>
      )}
      <p className="pcbNote">
        {d.mask === "White" ? "Black" : "White"} ink sits above the mask. Thin
        strips of mask can wash away between metal details.
      </p>
      {!d.templateId && check("invert", "Invert brightness")}
      {d.bands >= 3 && d.windows && check("light", "Simulate a warm backlight")}
      {b && <LayerBalance b={b} />}
      {!d.templateId && (
        <>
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
        </>
      )}
    </>
  );
}

export function BoardPanel(
  props: Options & { fab: Fab; select: (fab: Fab) => void },
) {
  const { d, change, fab, select } = props,
    { range, check, choice } = controls(props);
  const { w, h } = geometry(d);
  const rules = templateFor(d)?.rules;
  const t = d.template,
    thicknesses = [0.8, 1, 1.6];
  return (
    <>
      <h2>Board &amp; finish</h2>
      {d.templateId ? (
        <h3>{formatName(d)}</h3>
      ) : (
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
              track("studio_template_select", {
                template: templates[template],
              });
            }}
          />
        </label>
      )}
      <p className="pcbNote">
        {w} × {h} mm · Two copper layers
      </p>
      {t === 2 && range("diameter", "Diameter", " mm")}
      {!d.templateId && t === 3 && (
        <>
          {range("width", "Width", " mm")}
          {range("height", "Height", " mm")}
        </>
      )}
      <h3>FR-4 thickness</h3>
      <ChoiceStrip
        label="FR-4 thickness"
        items={thicknesses.map((n) => n.toFixed(1) + " mm")}
        value={thicknesses.indexOf(d.thin)}
        onChange={(i) => change({ thin: thicknesses[i] })}
      />
      <FinishPanel {...props} />
      <label className="pcbField">
        Fabrication profile
        <FilterSelect
          label="Fabrication profile"
          options={[...fabs]}
          value={fab}
          onSelect={(v) => select(v as Fab)}
        />
      </label>
      {rules && (
        <p className="pcbNote">
          The original uses {rules.min_copper_width_mm} mm lines. Choose PCBWay,
          JLCPCB or Elecrow Advanced. OSH Park needs thicker lines.
        </p>
      )}
      <h3>Board details</h3>
      {!d.templateId && (
        <>
          {t === 0 && check("hole", "3.2 mm lanyard hole")}
          {t === 1 && (
            <>
              {check("chamfer", "Chamfer top corners")}
              {check("sao", "Add six plated SAO pads")}
              <p className="pcbNote">
                14 × 3.2 mm lanyard slot. The optional 2 × 3 header has 1 mm
                drills on a 2.54 mm pitch. Pin 1 is marked. No power or data
                routing.
              </p>
            </>
          )}
          {t === 2 && check("ring", "Metal border ring")}
          {t === 3 &&
            (d.sample >= 9 ? (
              check("clipCorners", "Clip all four corners")
            ) : (
              <p className="pcbNote">
                Four 3.2 mm mounting holes, 6.5 mm from each edge.
              </p>
            ))}
          {t === 4 && check("stand", "Leave 10 mm clear for a stand")}
        </>
      )}
      {check("wideMargin", "Wide margins")}
      <p className="pcbNote">
        Trim art around edges and holes to leave at least 0.7 mm for routing.
        Useful for Elecrow.
      </p>
      {!d.templateId && (
        <>
          {check("bites", "Mouse-bite perforations")}
          {d.bites && (
            <p className="pcbNote">
              Routed notches flank two rows of 0.5 mm non-plated holes. Confirm
              tab placement with your fabricator.
            </p>
          )}
          {check("mark", "Made at ShipAtoms · back silk")}
          {choice("shape", "Metal accent")}
        </>
      )}
    </>
  );
}

function FinishPanel({ d, change }: Options) {
  return (
    <>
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
                  ? "Lead-free solder gives silver highlights a rippled shine. Small details can look softer."
                  : "Flat gold over nickel keeps edges sharp and usually costs more."}
              </small>
            </span>
            {name === d.finish && <Icon name="check" />}
          </button>
        ))}
      </div>
    </>
  );
}
