"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import PcbBoard3D, { type PcbBoard3DHandle } from "@/components/PcbBoard3D";
import PcbShareSheet, { downloadFile } from "@/components/PcbShareSheet";
import { PcbIcon as Icon, type IconName } from "@/components/PcbIcon";
import { ActionButton, ChoiceStrip } from "@/components/ShellKit";
import { track } from "@/lib/analytics";
import {
  geometry,
  presets,
  templates,
  samples,
  slugs,
  type Design,
} from "@/lib/pcb-art-studio/design";
import { compose, type Draft } from "@/lib/pcb-art-studio/artwork";
import {
  importImage,
  paint,
  films,
  type Film,
} from "@/lib/pcb-art-studio/render";
import { previewQueue, type PreviewFrame } from "@/lib/pcb-art-studio/preview";
import { boardToSpec, studioProjection } from "@/lib/pcb-art-studio/surface";
import {
  edit,
  historyFor,
  readDraft,
  saveDraft,
} from "@/lib/pcb-art-studio/history";
import {
  parseDesign,
  restoreDesign,
  studioPath,
  encodeDesign,
} from "@/lib/pcb-art-studio/share";
import {
  LayerBalance,
  ArtPanel,
  StylePanel,
  BoardPanel,
  FinishPanel,
  OrderPanel,
  type Change,
} from "./Inspector";

const posterFrames = presets.map((d) => {
  const { halfWidth, halfHeight } = studioProjection(geometry(d));
  const aspect = halfWidth / halfHeight;
  // Fit the board, allowing transparent margins of the 1.28:1 WebP to crop.
  const span = Math.max(1.28, aspect);
  return {
    "--pcb-poster-width": `min(${((span / aspect) * 100).toFixed(3)}cqw, ${(span * 100).toFixed(3)}cqh)`,
  } as CSSProperties;
});
const storageKey = "pcb-studio-v2";
const steps = ["Art", "Style", "Board", "Finish", "Share & order"];
const icons: IconName[] = ["art", "style", "board", "finish", "share"];
type Preview = ReturnType<typeof compose>;

function Flat({
  b,
  film = "All",
  rear = false,
}: {
  b: Preview;
  film?: Film;
  rear?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.replaceChildren(paint(b, film, rear));
  }, [b, film, rear]);
  return <div className="pcbFlat" ref={root} />;
}
function FilmLegend({
  b,
  film,
  rear,
}: {
  b: Preview;
  film: Film;
  rear: boolean;
}) {
  if (film === "All" && !rear) return <LayerBalance b={b} />;
  const pads = b.holes.filter((p) => p.pad).length;
  const title =
    film === "All"
      ? "Combined layers"
      : film === "Mask"
        ? "Mask openings"
        : film === "Ink"
          ? "Silkscreen"
          : film;
  const filename = {
    Copper: rear ? "B_Cu.gbl" : "F_Cu.gtl",
    Mask: rear ? "B_Mask.gbs" : "F_Mask.gts",
    Ink: rear ? "B_Silkscreen.gbo" : "F_Silkscreen.gto",
    All: "Mirrored for back-side viewing",
    Drills: "drill.drl",
  }[film];
  const hasArt =
    film === "Copper"
      ? pads || (!rear && (b.counts[1] || b.counts[2]))
      : film === "Mask"
        ? pads || b.counts[4] || (!rear && b.counts[2])
        : film === "Ink"
          ? rear
            ? b.backInk
            : b.counts[3]
          : film === "Drills"
            ? b.holes.length
            : true;
  return (
    <div className="pcbLegend" role="status">
      <strong>
        {rear ? "Back" : "Front"} · {title}
      </strong>
      <span>
        {!hasArt
          ? "Empty layer"
          : film === "Drills"
            ? filename +
              " · " +
              pads +
              " plated · " +
              (b.holes.length - pads) +
              " non-plated"
            : filename}
      </span>
    </div>
  );
}
function Tool({
  icon,
  label,
  run,
  pressed,
  disabled,
}: {
  icon: IconName;
  label: string;
  run: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      className="pcbTool"
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={run}
      aria-pressed={pressed}
    >
      <Icon name={icon} />
    </button>
  );
}
function localDraft(): Draft | undefined {
  const query = new URLSearchParams(location.search).get("design");
  if (query) {
    const design = parseDesign(query);
    const url = new URL(location.href);
    url.searchParams.delete("design");
    history.replaceState(
      history.state,
      "",
      url.pathname + url.search + url.hash,
    );
    return { design };
  }
  if (location.hash.startsWith("#board=")) {
    const design = restoreDesign(
      JSON.parse(decodeURIComponent(location.hash.slice(7))),
    );
    if (design.template) design.thin = 1.6;
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search,
    );
    return { design };
  }
  const saved = localStorage.getItem(storageKey);
  if (saved) return readDraft(saved);
  const legacy = localStorage.getItem("pcb-studio-v1");
  if (legacy) {
    const design = restoreDesign(JSON.parse(legacy));
    if (design.template) design.thin = 1.6;
    return { design };
  }
}

export default function Studio({
  initialCode,
  initialDesign = presets[0],
}: {
  initialCode?: string;
  initialDesign?: Design;
}) {
  const [state, dispatch] = useReducer(
    edit,
    historyFor({ design: initialDesign }, !!initialCode),
  );
  const { shared, present: draft, past, future } = state;
  const d = draft.design,
    t = d.template;
  const [step, stepTo] = useState(0),
    [share, setShare] = useState(false),
    [flat, setFlat] = useState(false);
  const [film, selectFilm] = useState<Film>("All"),
    [rear, showRear] = useState(false);
  const [loading, start] = useState(true),
    [ready, ready3D] = useState(false),
    [tilt, setTilt] = useState(false);
  const [message, say] = useState(""),
    [saveStatus, setSaveStatus] = useState<"pending" | "saved" | "failed">(
      "pending",
    ),
    [busy, setBusy] = useState(false);
  const [active, activate] = useState(!!initialCode),
    [offline, setOffline] = useState(false),
    [reading, setReading] = useState(false);
  const [retry, setRetry] = useState(0),
    [preview, setPreview] = useState<PreviewFrame>();
  const [queue] = useState(previewQueue);
  const warnedAboutStorage = useRef(false);
  const stage = useRef<HTMLDivElement>(null),
    viewer = useRef<PcbBoard3DHandle>(null),
    job = useRef<Worker | null>(null);
  const b = preview?.b,
    stale = loading || preview?.draft !== draft;
  const spec = useMemo(
    () =>
      preview ? { ...boardToSpec(preview.b), prepared: preview.maps } : null,
    [preview],
  );
  const { w, h, thickness } = geometry(d);
  const uploadLink = !!initialCode?.startsWith("u-");
  const preset = !draft.art && !uploadLink && encodeDesign(d) === "v2" + t;
  const title =
    d.title.trim() ||
    (draft.art || (uploadLink && shared) ? "Your artwork" : samples[d.sample]);
  const [back, flip] = useState(false),
    [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    async function restore() {
      try {
        let next: Draft | undefined;
        if (uploadLink) {
          const response = await fetch(
            "/api/pcb-art-design?code=" + initialCode,
            { signal: AbortSignal.timeout(12000) },
          );
          if (!response.ok) throw Error();
          next = readDraft(await response.text());
        } else if (!initialCode) next = localDraft();
        if (cancelled) return;
        if (next)
          dispatch({ type: "restore", draft: next, shared: !!initialCode });
        start(false);
      } catch {
        if (cancelled) return;
        if (!uploadLink) start(false);
        say(
          uploadLink
            ? "Could not load the shared artwork. Reconnect and retry."
            : "Could not restore saved settings. You can still edit this board.",
        );
      }
    }
    if (loading) void restore();
    return () => {
      cancelled = true;
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, [initialCode, uploadLink, retry, loading]);

  useEffect(() => {
    if (loading || shared) return;
    if (initialCode && location.pathname.includes("/s/"))
      history.replaceState(history.state, "", studioPath);
    setSaveStatus("pending");
    function store() {
      try {
        localStorage.setItem(storageKey, saveDraft(draft));
        setSaveStatus("saved");
        warnedAboutStorage.current = false;
      } catch {
        setSaveStatus("failed");
        if (!warnedAboutStorage.current) {
          warnedAboutStorage.current = true;
          say(
            "Autosave is unavailable. Use Share to save your work before leaving.",
          );
        }
      }
    }
    const timer = setTimeout(store, 220);
    window.addEventListener("pagehide", store);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", store);
    };
  }, [draft, shared, loading, initialCode]);

  useEffect(() => () => queue.dispose(), [queue]);
  const interactive = useRef(false);
  interactive.current = active && !unavailable;
  useEffect(() => {
    if (loading) return;
    viewer.current?.interrupt();
    let cancel: (() => void) | undefined;
    const id = requestAnimationFrame(() => {
      cancel = queue.request(draft, interactive.current, setPreview, () =>
        say("Could not prepare this preview. Check your connection and retry."),
      );
    });
    return () => {
      cancel?.();
      cancelAnimationFrame(id);
    };
  }, [draft, loading, retry, queue]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        share ||
        loading ||
        e.altKey ||
        (!e.metaKey && !e.ctrlKey) ||
        e.key.toLowerCase() !== "z"
      )
        return;
      if (
        e.target instanceof Element &&
        e.target.closest('input[type="text"],textarea,[contenteditable]')
      )
        return;
      e.preventDefault();
      dispatch({ type: e.shiftKey ? "redo" : "undo" });
      say("");
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [share, loading]);
  useEffect(() => () => job.current?.terminate(), []);
  useEffect(() => {
    flip(false);
  }, [t, w, h, d.chamfer, d.bites]);

  function replace(next: Draft, group?: string) {
    dispatch({ type: "replace", draft: next, group });
    say("");
    activate(true);
  }
  const change: Change = (patch, group) =>
    replace({ ...draft, design: { ...d, ...patch } }, group);
  const options = { d, change, commit: () => dispatch({ type: "commit" }) };
  function go(index: number) {
    options.commit();
    stepTo(index);
    const grid = stage.current?.querySelector(".pcbGrid");
    if (grid && grid.getBoundingClientRect().top < 0)
      grid.scrollIntoView({ block: "start", behavior: "instant" });
  }
  async function upload(file: File) {
    setReading(true);
    try {
      const art = await importImage(file);
      replace({ design: { ...d, fit: "Contain", scale: 100 }, art });
    } catch (error) {
      say((error as Error).message);
    } finally {
      setReading(false);
    }
  }

  function download() {
    if (!b || stale || b.errors.length || busy) return;
    setBusy(true);
    say("");
    const finish = () => {
      job.current?.terminate();
      job.current = null;
      setBusy(false);
    };
    try {
      const worker = new Worker(
        new URL(
          "../../../lib/pcb-art-studio/export.worker.ts",
          import.meta.url,
        ),
        { type: "module" },
      );
      job.current = worker;
      worker.onmessage = ({ data }) => {
        finish();
        if (data.error) {
          say(data.error);
          return;
        }
        downloadFile(
          new Blob([data.bytes], { type: "application/zip" }),
          "shipatoms-" + slugs[t] + ".zip",
        );
        track("studio_export", {
          template: templates[t],
          mask_color: d.mask,
          finish: d.finish,
        });
        say(
          "Checked ZIP downloaded. Review the layers in your fabricator’s preview.",
        );
      };
      worker.onerror = () => {
        finish();
        say("Could not start Gerber verification. Reconnect and try again.");
      };
      const { edge: _, ...data } = b;
      worker.postMessage(data);
    } catch {
      finish();
      say("Could not package the board. Try again in a current browser.");
    }
  }
  const capture = useCallback(
    async (small: boolean) => {
      if (!b || stale) return null;
      const width = small ? 720 : 2400,
        height = small ? 480 : 1500;
      if (ready && viewer.current)
        return viewer.current.captureStudioPng({
          width,
          height,
          reset: small,
          transparent: small,
          includeWordmark: !small,
        });
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return null;
      ctx.canvas.width = width;
      ctx.canvas.height = height;
      if (!small) {
        ctx.fillStyle = "#e6f3e9";
        ctx.fillRect(0, 0, width, height);
      }
      const k = 0.86 * Math.min(width / b.W, height / b.H);
      ctx.drawImage(
        paint(b),
        (width - k * b.W) / 2,
        (height - k * b.H) / 2,
        k * b.W,
        k * b.H,
      );
      return new Promise<Blob | null>((resolve) =>
        ctx.canvas.toBlob(resolve, "image/png"),
      );
    },
    [b, stale, ready],
  );
  const showShare = () => {
    activate(true);
    setShare(true);
  };
  const stageTool = (op: (v: PcbBoard3DHandle) => void) => {
    activate(true);
    if (viewer.current) op(viewer.current);
  };

  return (
    <div className="pcbApp" ref={stage}>
      {shared && (
        <div className="pcbRemix">
          <div>
            <strong>Make it yours</strong>
            <span>Edits create your own copy. The original stays intact.</span>
          </div>
          <ActionButton
            primary
            disabled={loading}
            onClick={() => {
              dispatch({ type: "fork" });
              track("studio_share", {
                method: "remix",
                template: templates[t],
              });
            }}
          >
            Remix this board
            <Icon name="arrow" />
          </ActionButton>
        </div>
      )}
      <div className="pcbGrid">
        <div className="pcbStage" aria-label="Board preview">
          <div className="pcbRow pcbActions">
            <div className="pcbPill">
              <button
                type="button"
                aria-pressed={!flat}
                onClick={() => {
                  activate(true);
                  setFlat(false);
                  if (unavailable) viewer.current?.retry();
                }}
              >
                <Icon name="cube" size={17} />
                3D
              </button>
              <button
                type="button"
                aria-pressed={flat}
                onClick={() => {
                  if (!flat) showRear(back);
                  setFlat(true);
                  if (tilt) viewer.current?.setAutoTilt(false);
                  setTilt(false);
                }}
              >
                <Icon name="layers" size={17} />
                Layers
              </button>
            </div>
            <div className="pcbHistory">
              <Tool
                icon="undo"
                label="Undo"
                disabled={!past.length}
                run={() => {
                  dispatch({ type: "undo" });
                  say("");
                }}
              />
              <Tool
                icon="redo"
                label="Redo"
                disabled={!future.length}
                run={() => {
                  dispatch({ type: "redo" });
                  say("");
                }}
              />
              <ActionButton primary onClick={showShare} disabled={stale}>
                <Icon name="share" size={17} />
                Share
              </ActionButton>
            </div>
          </div>
          <div className="pcbViewport">
            <div
              className="pcbLive"
              style={posterFrames[t]}
              data-hide={flat}
              aria-hidden={flat}
              inert={flat}
            >
              <PcbBoard3D
                ref={viewer}
                spec={spec}
                mode="interactive"
                active={active}
                paused={flat}
                onReady={ready3D}
                onFailure={setUnavailable}
                onInteraction={() => setTilt(false)}
                posterSrc={
                  preset ? "/pcb-art/cards/" + slugs[t] + ".webp" : undefined
                }
                posterSrcSet={
                  preset
                    ? `/pcb-art/cards/${slugs[t]}-small.webp 384w, /pcb-art/cards/${slugs[t]}-medium.webp 640w, /pcb-art/cards/${slugs[t]}.webp 1344w`
                    : undefined
                }
                posterAlt={
                  title +
                  " · " +
                  templates[t] +
                  " in " +
                  d.mask +
                  " and " +
                  d.finish
                }
                fallback={
                  b ? (
                    <Flat b={b} />
                  ) : (
                    <span className="pcbLoading">Preparing artwork...</span>
                  )
                }
              />
            </div>
            {flat && b && <Flat b={b} film={film} rear={rear} />}
          </div>
          <div className="pcbBottom">
            {flat && b ? (
              <div className="pcbPill pcbCamera pcbFilms">
                <ChoiceStrip
                  label="Preview fabrication layers"
                  items={[...films]}
                  value={films.indexOf(film)}
                  onChange={(i) => selectFilm(films[i])}
                />
                <Tool
                  label={rear ? "Show front layers" : "Show back layers"}
                  icon="flip"
                  pressed={rear}
                  run={() => showRear(!rear)}
                />
              </div>
            ) : unavailable ? (
              <div className="pcbFallback" role="status">
                <span>2D preview · 3D unavailable</span>
                <button type="button" onClick={() => viewer.current?.retry()}>
                  Retry
                </button>
              </div>
            ) : (
              <div
                className="pcbPill pcbCamera"
                role="group"
                aria-label="Camera"
              >
                <Tool
                  icon="zoomOut"
                  label="Zoom out"
                  disabled={stale}
                  run={() => stageTool((v) => v.zoom(0.82))}
                />
                <Tool
                  icon="zoomIn"
                  label="Zoom in"
                  disabled={stale}
                  run={() => stageTool((v) => v.zoom(1.22))}
                />
                <span />
                <Tool
                  icon="flip"
                  label={back ? "View front" : "View back"}
                  disabled={stale}
                  run={() =>
                    stageTool((v) => {
                      v.resetView(back ? "front" : "back");
                      flip(!back);
                    })
                  }
                />
                <Tool
                  icon={tilt ? "pause" : "tilt"}
                  label={tilt ? "Pause tilt" : "Auto tilt"}
                  disabled={stale}
                  pressed={tilt}
                  run={() =>
                    stageTool((v) => {
                      v.setAutoTilt(!tilt);
                      setTilt(!tilt);
                    })
                  }
                />
                <Tool
                  icon="reset"
                  label="Reset view"
                  disabled={stale}
                  run={() =>
                    stageTool((v) => {
                      v.resetView();
                      flip(false);
                    })
                  }
                />
              </div>
            )}
            {flat && b ? (
              <FilmLegend b={b} film={film} rear={rear} />
            ) : (
              <div className="pcbDetails">
                <div>
                  <strong>{title}</strong>
                  <span>{templates[t]}</span>
                </div>
                <div>
                  <span>
                    {w} × {h} × {thickness.toFixed(1)} mm
                  </span>
                  <span>
                    {d.mask} ·{" "}
                    {d.finish === "ENIG Gold" ? "ENIG Gold" : "HASL Silver"}
                  </span>
                </div>
              </div>
            )}
          </div>
          {message && (
            <div className="pcbMessage" role="status">
              {message}
              {stale ? (
                <button
                  type="button"
                  onClick={() => {
                    say("");
                    setRetry((v) => v + 1);
                  }}
                >
                  Retry
                </button>
              ) : (
                <Tool
                  icon="close"
                  label="Dismiss message"
                  run={() => say("")}
                />
              )}
            </div>
          )}
        </div>
        <aside className="pcbInspector" aria-label="Design your board">
          <div className="pcbSteps" role="group" aria-label="Studio steps">
            {steps.map((name, i) => (
              <button
                type="button"
                key={name}
                aria-label={name}
                aria-current={step === i ? "step" : undefined}
                onClick={() => go(i)}
              >
                <Icon name={icons[i]} />
                <span>
                  {i === 4 ? (
                    <>
                      Share<span className="pcbOrderLabel"> &amp; order</span>
                    </>
                  ) : (
                    name
                  )}
                </span>
              </button>
            ))}
          </div>
          <fieldset disabled={loading || reading || busy} className="pcbPanel">
            {step === 0 && (
              <ArtPanel
                draft={draft}
                replace={replace}
                upload={upload}
                loading={reading}
              />
            )}
            {step === 1 && <StylePanel {...options} b={b} />}
            {step === 2 && <BoardPanel {...options} />}
            {step === 3 && <FinishPanel {...options} />}
            {step === 4 && (
              <OrderPanel
                b={b}
                download={download}
                busy={busy}
                share={showShare}
                stale={stale}
              />
            )}
            {b && b.errors.length > 0 && step !== 4 && (
              <button
                type="button"
                onClick={() => go(4)}
                className="pcbProblem"
              >
                {b.errors[0]} Review checks
              </button>
            )}
            <div className="pcbRow pcbNext">
              <span>
                {loading
                  ? "Loading..."
                  : shared
                    ? "Shared design"
                    : saveStatus === "failed"
                      ? "Unsaved"
                      : offline
                        ? "Offline"
                        : saveStatus === "saved"
                          ? "Saved on device"
                          : "Saving..."}
              </span>
              {step < 4 && (
                <ActionButton primary onClick={() => go(step + 1)}>
                  {steps[step + 1]}
                  <Icon name="arrow" size={18} />
                </ActionButton>
              )}
            </div>
          </fieldset>
        </aside>
      </div>
      {share && (
        <PcbShareSheet
          onClose={() => setShare(false)}
          draft={draft}
          hasWebGL={ready}
          existingCode={shared ? initialCode : undefined}
          onCapturePng={capture}
        />
      )}
    </div>
  );
}
