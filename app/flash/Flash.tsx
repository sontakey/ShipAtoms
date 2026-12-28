"use client";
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
  projects,
  vendors,
  methods,
  issueDraft,
  type Entry,
} from "@/lib/flash";

function Installer({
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
        target={entry && board ? { entry, chip: board.chip } : undefined}
        onWriting={setWriting}
      />
      {board && entry && (
        <div inert={writing}>
          <a href={entry.url} target="_blank" rel="noopener">
            GitHub release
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
  sort: "Featured",
};
const facets = ["vendor", "board", "chip", "category", "mode"] as const;
const featured = [
  "waveshare-amoled-216-desk",
  "m5stack-cardputer-uiflow",
  "t-deck-launcher",
  "xiao-esp32s3-uiflow",
  "generic-esp32-s3-proxy",
  "waveshare-amoled-206-watch-bootloader",
];
function rank(e: Entry) {
  const i = featured.indexOf(e.parts?.[0]?.id ?? "");
  return i < 0 ? featured.length : i;
}
export default function Flash({ boards }: { boards: Board[] }) {
  const [state, change, reset] = useBrowseState(defaults);
  const [selection, select] = useState<{ entry: Entry; board: Board }>();
  const [limit, setLimit] = useState(12);
  const single = boards.length === 1;
  const rows = hub.entries.flatMap((entry) => {
    const model = boards.find((b) => b.slug === entry.board);
    if (!model) return [];
    const project = projects[entry.project];
    return [
      {
        model,
        entry,
        project,
        vendor: model.vendor,
        chip: model.chip,
        category: project.category,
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
      facets.every((f) => f === except || !state[f] || r[f] === state[f]),
    );
  const results = match().sort((a, b) =>
    state.sort === "Board A–Z"
      ? a.model.name.localeCompare(b.model.name)
      : state.sort === "Firmware A–Z"
        ? a.project.name.localeCompare(b.project.name)
        : rank(a.entry) - rank(b.entry),
  );
  const props = (k: (typeof facets)[number]) => ({
    value: state[k],
    onSelect: (v: string) => change({ [k]: v }),
    counts: facetCounts(match(k), (r) => r[k]),
  });
  return (
    <section id="installers">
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
        noun="builds"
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
            options={["Featured", "Board A–Z", "Firmware A–Z"]}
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
      <div className="firmware-grid">
        {results.slice(0, limit).map(({ entry, model, project, mode }, i) => (
          <article
            key={model.slug + entry.project + (entry.variant ?? "")}
            className="firmware-card"
          >
            <a className="firmware-photo" href={"/flash/" + model.slug}>
              <small>{vendors[model.vendor]}</small>
              <ResourcePhoto src={model.image} eager={i < 3} />
              <small>{model.chip}</small>
              <strong>{model.name}</strong>
            </a>
            <div className="firmware-body">
              <small>{project.category}</small>
              <h2>{project.name}</h2>
              {entry.variant && (
                <strong>
                  {entry.variant} display only
                  {entry.variant === "ILI9881C" ? " · untested upstream" : ""}
                </strong>
              )}
              <p>{project.summary}</p>
              {entry.warning && (
                <p>
                  <strong>{entry.warning}</strong>
                </p>
              )}
              {entry.asset && <code>{entry.asset}</code>}
              <div className="firmware-credit">
                <a href={project.repo}>{project.creator}</a> · {project.license}
              </div>
              {mode === "direct" ? (
                <ActionButton
                  primary
                  onClick={() => select({ board: model, entry })}
                >
                  Flash in browser
                </ActionButton>
              ) : (
                <ActionLink href={entry.url}>{methods[mode]} →</ActionLink>
              )}
              <div className="firmware-links">
                <a href={entry.evidence ?? model.source}>
                  {mode === "direct"
                    ? "Flash layout"
                    : entry.evidence
                      ? "Board guide"
                      : "Photo source"}
                </a>
                {mode === "direct" ? (
                  <a href={entry.url}>
                    {entry.project === "tas"
                      ? "Installer release"
                      : entry.url.split("/").at(-1) + " release"}
                  </a>
                ) : (
                  <a href={project.repo}>Source code</a>
                )}
              </div>
            </div>
            <Purchase
              flashHub
              boards={[{ ...model, slug: model.product ?? model.slug }]}
            />
          </article>
        ))}
      </div>
      {results.length > limit && (
        <ActionButton
          className="show-builds"
          onClick={() => setLimit(limit + 12)}
        >
          Show more firmware
        </ActionButton>
      )}
      {selection && (
        <Installer {...selection} close={() => select(undefined)} />
      )}
    </section>
  );
}
