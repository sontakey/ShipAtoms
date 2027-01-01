"use client";
import { useRememberBoard, storageNote } from "@/components/BoardMemory";
import { useState, useRef, useEffect } from "react";
import { useBrowseState } from "@/components/useBrowseState";
import { SectionHeading } from "@/components/LibraryKit";
import { SearchField } from "@/components/PageKit";
import {
  FilterBar,
  FilterSelect,
  FilterChips,
  NoMatches,
  facetCounts,
} from "@/components/Filters";
import { ActionButton, ActionLink, ResourcePhoto } from "@/components/ShellKit";
import { Purchase } from "@/components/Purchase";
import WebFlasher from "@/components/WebFlasher";
import hub from "@/data/flash-hub.json";
import type { Board } from "@/lib/flash-boards";
import {
  appPath,
  groupApps,
  pixelShelves,
  projects,
  vendors,
  methods,
  issueDraft,
  type Entry,
} from "@/lib/flash";

export function Installer({
  board,
  entry,
  close,
}: {
  board?: Board;
  entry?: Entry;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [writing, setWriting] = useState(false);
  const project = entry && projects[entry.project];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="flash-dialog"
      aria-labelledby="installer-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!writing) close();
      }}
    >
      <div className="flash-actions">
        <small>USB / WEB SERIAL</small>
        <ActionButton disabled={writing} onClick={close}>
          Close
        </ActionButton>
      </div>
      <h2 id="installer-title">{project?.name ?? "Flash your own .bin"}</h2>
      {board && (
        <>
          <strong>
            {board.brand} · {board.name}
            {entry?.variant && " · " + entry.variant + " only"}
          </strong>
          <p>{board.note}</p>
        </>
      )}
      {entry?.warning && (
        <p>
          <strong>{entry.warning}</strong>
        </p>
      )}
      {entry?.variant && (
        <p>
          Verify the display controller on your hardware. Chip detection cannot
          identify the panel.
        </p>
      )}
      <p>
        Back up settings first. Use a data cable and allow the board’s serial
        port. If needed, hold BOOT, tap RESET and release BOOT. Use only
        unprotected boards.
      </p>
      <WebFlasher
        firmware={project?.slug}
        target={entry && board ? { entry, chip: board.chip } : undefined}
        onWriting={setWriting}
      />
      {board && entry && (
        <div inert={writing}>
          <a href={entry.url} target="_blank" rel="noopener">
            {project?.collection ? "Pinned source" : "GitHub release"}
          </a>{" "}
          ·{" "}
          <a href={entry.evidence} target="_blank" rel="noopener">
            Flash layout
          </a>
          {entry.installer && (
            <>
              {" "}
              ·{" "}
              <a target="_blank" rel="noopener" href={entry.installer}>
                Official installer or downloads
              </a>
            </>
          )}
          <Purchase
            flashHub
            boards={[{ ...board, slug: board.product ?? board.slug }]}
          />
        </div>
      )}
    </dialog>
  );
}
export function CustomFlash() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ActionButton onClick={() => setOpen(true)}>
        Flash your own .bin
      </ActionButton>
      {open && <Installer close={() => setOpen(false)} />}
    </>
  );
}

export function Submit() {
  const [draft, setDraft] = useState(""),
    [error, setError] = useState("");
  return (
    <section id="submit">
      <SectionHeading>Submit your firmware</SectionHeading>
      <p>
        Feature your open-source app in the hub. Prepare a public issue, review
        it on GitHub and submit it there for compatibility checks.
      </p>
      <form
        onInput={() => {
          setDraft("");
          setError("");
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const value = (k: string) => String(data.get(k) ?? "").trim();
          try {
            setDraft(
              issueDraft(
                value("repo"),
                value("boards"),
                value("chip"),
                value("link"),
              ),
            );
          } catch (err) {
            setError((err as Error).message);
          }
        }}
      >
        <label>
          GitHub repository
          <input
            name="repo"
            type="url"
            placeholder="https://github.com/owner/project"
            required
            maxLength={180}
          />
        </label>
        <label>
          Target boards and revisions
          <input
            name="boards"
            placeholder="Cardputer, original"
            required
            maxLength={160}
          />
        </label>
        <label>
          Chip
          <input name="chip" placeholder="ESP32-S3" required maxLength={60} />
        </label>
        <label>
          Release .bin or web flasher
          <input
            name="link"
            type="url"
            placeholder="https://"
            required
            maxLength={500}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {draft ? (
          <div role="status">
            <p>
              Draft ready. Nothing has been sent. Submit the issue on GitHub to
              finish.
            </p>
            <ActionLink primary href={draft} target="_blank" rel="noopener">
              Review on GitHub
            </ActionLink>
          </div>
        ) : (
          <ActionButton primary type="submit">
            Prepare GitHub issue
          </ActionButton>
        )}
      </form>
    </section>
  );
}

const defaults = {
  q: "",
  vendor: "",
  chip: "",
  board: "",
  category: "",
  mode: "",
  collection: "",
  wifi: "",
  sd: "",
  key: "",
  sort: "Featured",
};
const facets = [
  "vendor",
  "board",
  "chip",
  "category",
  "mode",
  "collection",
  "wifi",
  "sd",
  "key",
] as const;
const featured = [
  "term",
  "popkawatch",
  "app-pixels-orbital-arcade",
  "quota",
  "desk",
  "watch",
  "uiflow",
  "popkamaps",
  "home-assistant-voice-display",
  "mesh",
  "fovea",
  "geomap",
  "M5-Tab5-ESPHome-LVGL",
  "CCXBot",
  "lily",
  "wled",
  "memoframe",
  "radio",
  "framini",
  "geoquake",
  "esp32-photoframe",
];
function rank(e: Entry) {
  const i = featured.indexOf(e.project);
  return i < 0 ? featured.length : i;
}
export default function Flash({
  boards,
  pixels = false,
}: {
  boards: Board[];
  pixels?: boolean;
}) {
  const [state, change, reset] = useBrowseState(defaults);
  const [limit, setLimit] = useState(12);
  const single = boards.length === 1;
  const limited = useRememberBoard(
    single ? boards[0].slug : boards.find((b) => b.slug === state.board)?.slug,
  );
  const rows = hub.entries.flatMap((entry) => {
    const model = boards.find((b) => b.slug === entry.board);
    if (!model) return [];
    const project = projects[entry.project];
    if (pixels && project.collection !== "app-pixels") return [];
    const needs = (name: string) =>
      project.requirements?.includes(name) ? "yes" : "no";
    return [
      {
        model,
        entry,
        project,
        vendor: model.vendor,
        chip: model.chip,
        category: project.category,
        collection: project.collection ?? "other",
        wifi: needs("WiFi"),
        sd: needs("microSD"),
        key: needs("API key"),
        mode: entry.mode,
        board: model.slug,
      },
    ];
  });
  const terms = state.q.toLowerCase().trim().split(/\s+/);
  const searched = rows.filter((r) => {
    const text = [
      r.model.name,
      r.model.brand,
      r.entry.variant,
      r.chip,
      r.board,
      r.category,
      r.project.name,
      r.project.collection?.replaceAll("-", " "),
      r.project.creator,
      r.project.summary,
      methods[r.mode],
    ]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => text.includes(t));
  });
  const match = (except = "") =>
    searched.filter((r) =>
      facets.every(
        (f) =>
          f === except ||
          !state[f] ||
          r[f] === state[f] ||
          (!pixels && ["wifi", "sd", "key"].includes(f)) ||
          (pixels && f === "collection"),
      ),
    );
  const results = groupApps(match()).sort(([a], [b]) =>
    state.sort === "Board A–Z"
      ? a.model.name.localeCompare(b.model.name)
      : state.sort === "Firmware A–Z"
        ? a.project.name.localeCompare(b.project.name)
        : rank(a.entry) - rank(b.entry),
  );
  const props = (k: (typeof facets)[number]) => ({
    value: state[k],
    onSelect: (v: string) => change({ [k]: v }),
    counts: facetCounts(groupApps(match(k)), (group) => group.map((r) => r[k])),
  });
  const sections = pixels
    ? pixelShelves
        .map(({ title, ids }) => ({
          category: title,
          groups: results.filter(([row]) => ids.includes(row.entry.project)),
        }))
        .filter((section) => section.groups.length)
    : [{ category: "", groups: results.slice(0, limit) }];
  return (
    <section id="installers">
      {limited && single && <small role="status">{storageNote}</small>}
      {!single && (
        <FilterChips
          label="Board vendor"
          options={{ "": "All vendors", ...vendors }}
          value={state.vendor}
          onSelect={(vendor) => change({ vendor, board: "" })}
        />
      )}
      {!single && (
        <FilterChips
          label="Firmware category"
          options={["All categories", ...new Set(rows.map((r) => r.category))]}
          value={state.category || "All categories"}
          onSelect={(v) =>
            change({ category: v === "All categories" ? "" : v })
          }
        />
      )}
      <FilterBar
        label="Firmware filters"
        presets={[
          { name: "Flash in browser", apply: () => change({ mode: "direct" }) },
          {
            name: "Official web flashers",
            apply: () => change({ mode: "web" }),
          },
        ]}
        count={results.length}
        noun="apps"
        reset={reset}
        term={state.q}
        clearSearch={() => change({ q: "" }, true)}
        search={
          <SearchField
            label="Search firmware or board"
            placeholder="Search"
            value={state.q}
            onChange={(e) => change({ q: e.target.value }, true)}
          />
        }
        sort={
          <FilterSelect
            label="Sort firmware"
            value={state.sort}
            options={
              pixels
                ? ["Featured", "Firmware A–Z"]
                : ["Featured", "Board A–Z", "Firmware A–Z"]
            }
            onSelect={(sort) => change({ sort })}
          />
        }
      >
        {!single && (
          <FilterSelect
            label="Vendor"
            placeholder="All vendors"
            options={vendors}
            {...props("vendor")}
            onSelect={(vendor) => {
              const selected = boards.find((b) => b.slug === state.board);
              change(
                !pixels && vendor && selected && selected.vendor !== vendor
                  ? { vendor, board: "" }
                  : { vendor },
              );
            }}
          />
        )}
        {!single && (
          <FilterSelect
            label="Board"
            placeholder="All boards"
            options={Object.fromEntries(boards.map((b) => [b.slug, b.name]))}
            {...props("board")}
          />
        )}
        {!single && (
          <FilterSelect
            label="Chip"
            placeholder="All chips"
            options={[...new Set(boards.map((b) => b.chip))]}
            {...props("chip")}
          />
        )}
        {!pixels && rows.some((r) => r.project.collection) && (
          <FilterSelect
            label="Collection"
            placeholder="All collections"
            options={{ "app-pixels": "App Pixels", other: "Other firmware" }}
            {...props("collection")}
          />
        )}
        {pixels && (
          <FilterSelect
            label="WiFi"
            placeholder="Any WiFi requirement"
            options={{ yes: "Needs WiFi", no: "Works offline" }}
            {...props("wifi")}
          />
        )}
        {pixels && (
          <FilterSelect
            label="microSD"
            placeholder="Any card requirement"
            options={{ yes: "Needs microSD", no: "Works without a card" }}
            {...props("sd")}
          />
        )}
        {pixels && (
          <FilterSelect
            label="API key"
            placeholder="Any key requirement"
            options={{ yes: "Needs an API key", no: "No key needed" }}
            {...props("key")}
          />
        )}
        <FilterSelect
          label="Category"
          placeholder="All categories"
          options={[...new Set(rows.map((r) => r.category))].sort()}
          {...props("category")}
        />
        <FilterSelect
          label="Installation"
          placeholder="All methods"
          options={methods}
          {...props("mode")}
        />
      </FilterBar>
      {!results.length && <NoMatches reset={reset} term={state.q} />}
      {sections.map(({ category, groups }, sectionIndex) => (
        <div key={category}>
          {category && (
            <SectionHeading meta={groups.length}>{category}</SectionHeading>
          )}
          <div className="firmware-grid">
            {groups.map((group, i) => {
              const { project, entry, model } = group[0];
              const multipleVariants = group.some(
                (r) =>
                  r.board === entry.board && r.entry.variant !== entry.variant,
              );
              const extra = new Set(group.map((r) => r.board)).size - 1;
              const video = project.media?.some((m) => m.youtube || m.video);
              return (
                <a
                  className="firmware-card"
                  key={entry.project}
                  href={appPath(
                    project,
                    multipleVariants ? { board: entry.board } : entry,
                  )}
                  data-category={project.category}
                >
                  <div
                    className="firmware-photo"
                    data-reference={!project.cover}
                  >
                    <ResourcePhoto
                      src={project.cover ?? model.image}
                      eager={sectionIndex === 0 && i < 4}
                    />
                    {video && (
                      <span className="clip-mark" aria-label="Video available">
                        <PlayIcon />
                      </span>
                    )}
                    {pixels && project.media?.[1] && (
                      <img
                        className="pixel-preview"
                        src={project.media[1].image}
                        loading="lazy"
                        alt=""
                      />
                    )}
                    {!project.cover && (
                      <span className="reference-note">Board photo</span>
                    )}
                  </div>
                  <div className="firmware-body">
                    <h2>{project.name}</h2>
                    {pixels ? (
                      <>
                        <p>{project.summary}</p>
                        <small>
                          {project.requirements?.join(" · ") ||
                            "Offline · No card required"}
                        </small>
                      </>
                    ) : (
                      <div className="compatible">
                        <span>{model.name}</span>
                        {extra > 0 && (
                          <b aria-label={extra + " more boards"}>+{extra}</b>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="firmware-foot">
                    <span>{project.creator}</span>
                    <small data-usb={entry.mode === "direct"}>
                      {entry.mode === "direct" ? "USB flash" : project.license}
                    </small>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      ))}
      {!pixels && results.length > limit && (
        <ActionButton
          className="show-builds"
          onClick={() => setLimit(limit + 12)}
        >
          Show more firmware
        </ActionButton>
      )}
    </section>
  );
}

export function PlayIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M7 4.9a1 1 0 0 1 1.5-.86l12 7.1a1 1 0 0 1 0 1.72l-12 7.1A1 1 0 0 1 7 19.1z" />
    </svg>
  );
}
