"use client";
import { BoardMemory } from "./BoardMemory";
import { track } from "@/lib/analytics";
import { useEffect, useState, useRef } from "react";
import { ActionButton, ChoiceStrip, HardwareThumb } from "./ShellKit";
import {
  key,
  empty,
  read,
  visit,
  toggleSaved,
  remove,
  merge,
  shared,
  shortlist,
  type Lists,
} from "@/lib/workbench";
import { Bookmark } from "./Bookmark";
import "./workbench.css";

// One subscription and one click handler per grid, including filtered and appended rows.
export function SaveGrid({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const { saved } = useLists();
  useEffect(() => {
    const paths = new Set(saved);
    root.current
      ?.querySelectorAll<HTMLButtonElement>("button[data-save]")
      .forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(paths.has(button.dataset.save!)),
        );
      });
  }, [children, saved]);
  return (
    <div
      className={className}
      ref={root}
      onClick={(event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>(
          "button[data-save]",
        );
        const path = button?.dataset.save;
        if (button && path) saveFrom(button, path, "card");
      }}
    >
      {children}
    </div>
  );
}

let fallback: Lists | undefined;
function load() {
  try {
    return fallback ?? read(localStorage.getItem(key));
  } catch {
    return empty;
  }
}
function update(change: (value: Lists) => Lists, placement = "workbench") {
  const previous = load();
  const next = change(previous);
  for (const path of new Set([...previous.saved, ...next.saved])) {
    const saved = next.saved.includes(path);
    if (saved !== previous.saved.includes(path))
      track(saved ? "save_project" : "unsave_project", {
        project_slug: path.split("/").pop(),
        placement,
      });
  }
  try {
    localStorage.setItem(key, JSON.stringify(next));
    fallback = undefined;
  } catch {
    fallback = next;
  }
  window.dispatchEvent(new Event(key));
  return next;
}

// Animate only a new save here, never restored bookmarks or other open tabs.
function saveFrom(
  button: HTMLButtonElement,
  path: string,
  placement: "card" | "detail",
) {
  const next = update((data) => toggleSaved(data, path), placement);
  if (!next.saved.includes(path)) {
    button.removeAttribute("data-collect");
    return;
  }
  const stamp = String(performance.now());
  button.dataset.collect = stamp;
  window.setTimeout(() => {
    if (button.dataset.collect === stamp) button.removeAttribute("data-collect");
  }, 550);
}
function useLists() {
  const [data, set] = useState(empty);
  useEffect(() => {
    const sync = () => set(load());
    sync();
    window.addEventListener(key, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.removeEventListener(key, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, []);
  return data;
}
export function SaveProject({ path }: { path: string }) {
  const saved = useLists().saved.includes(path);
  useEffect(() => {
    update((data) => visit(data, path));
  }, [path]);
  return (
    <div className="project-save">
      <ActionButton
        aria-pressed={saved}
        onClick={(e) => saveFrom(e.currentTarget, path, "detail")}
      >
        <Bookmark saved={saved} />
        {saved ? "Saved" : "Save project"}
      </ActionButton>
      <span role="status">
        {fallback
          ? "Storage unavailable. This page only."
          : saved
            ? "Saved on this device"
            : "On this device · No account needed"}
      </span>
    </div>
  );
}

type Entry = { href: string; name: string; owner: string; img: string };
export function Workbench({ current }: { current?: string }) {
  return (
    <>
      {!current && <BoardMemory />}
      <ProjectLists current={current} />
    </>
  );
}

function ProjectLists({ current }: { current?: string }) {
  const data = useLists();
  const [index, setIndex] = useState<Map<string, Entry>>();
  const [incoming, setIncoming] = useState<string[]>([]);
  const [choice, choose] = useState<number>();
  const [manual, setManual] = useState("");
  const [message, say] = useState("");
  const [expanded, expand] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (current) return;
    const open = () => {
      const list = shared(location.hash);
      setIncoming(list);
      if (list.length) choose(2);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [current]);
  const needed = !!(
    incoming.length ||
    data.saved.length ||
    data.recent.some((x) => x !== current)
  );
  useEffect(() => {
    if (!needed || index) return;
    const controller = new AbortController();
    fetch("/api/project-index", { signal: controller.signal })
      .then((r) => r.json())
      .then((rows: Entry[]) =>
        setIndex(new Map(rows.map((row) => [row.href, row]))),
      )
      .catch(() => {
        if (!controller.signal.aborted)
          say("Project previews unavailable. Reload to try again.");
      });
    return () => controller.abort();
  }, [needed, index]);
  const known = (path: string) => index?.has(path);
  const saved = data.saved.filter(known),
    recent = data.recent.filter((x) => x !== current && known(x)),
    links = incoming.filter(known);
  const tab = choice === 2 && !links.length ? undefined : choice;
  const active = tab ?? (saved.length ? 0 : 1);
  const items = [saved, recent, links][active];
  useEffect(() => {
    if (links.length && choice === 2)
      panel.current?.scrollIntoView({ block: "center" });
  }, [links.length, choice, incoming]);
  if (!index && message) return <div role="status">{message}</div>;
  if (
    !index ||
    (!saved.length &&
      !recent.length &&
      !links.length &&
      choice === undefined &&
      !message)
  )
    return null;
  const limit = current ? 3 : 6;
  async function copy() {
    const link = location.origin + "/" + shortlist(saved);
    try {
      await navigator.clipboard.writeText(link);
      track("share_shortlist");
      setManual("");
      say("Shortlist link copied.");
    } catch {
      setManual(link);
      say("Clipboard unavailable. Select the link and choose Copy.");
    }
  }
  return (
    <aside className="project-bench" aria-label="Your workbench" ref={panel}>
      <div className="bench-head">
        <div>
          <h2>Your workbench</h2>
          <span>
            {fallback
              ? "Storage unavailable. This page only."
              : "Saved on this device · No account needed"}
          </span>
        </div>
        <ChoiceStrip
          label="Project lists"
          items={[
            "Saved projects",
            "Recently viewed",
            ...(links.length ? ["Shared shortlist"] : []),
          ]}
          value={active}
          onChange={(i) => {
            choose(i);
            setManual("");
            expand(false);
            say("");
          }}
        />
      </div>
      <div className="bench-list">
        {items.slice(0, expanded ? undefined : limit).map((path) => {
          const row = index!.get(path)!;
          return (
            <div key={path}>
              <a href={path}>
                <div className="bench-image">
                  <HardwareThumb wide src={row.img} />
                  {row.img.startsWith("/products/") && (
                    <small>Hardware reference</small>
                  )}
                </div>
                <span>
                  {row.name}
                  <small>{row.owner}</small>
                </span>
              </a>
              {active === 0 && (
                <button
                  type="button"
                  aria-label={"Remove " + row.name + " from saved projects"}
                  onClick={() => {
                    update((d) => remove(d, path));
                    choose(0);
                    setManual("");
                    say(row.name + " removed.");
                  }}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>
      {!items.length && (
        <span>
          {active === 0
            ? "Use Save project on a build to find it here."
            : "Other projects you open will appear here."}
        </span>
      )}
      <div className="bench-foot">
        {items.length > limit && (
          <ActionButton onClick={() => expand(!expanded)}>
            {expanded ? "Show fewer" : "Show all " + items.length}
          </ActionButton>
        )}
        {!!items.length &&
          (active === 0 ? (
            <ActionButton onClick={copy}>Copy shortlist link</ActionButton>
          ) : active === 1 ? (
            <ActionButton
              onClick={() => {
                update((d) => ({ ...d, recent: [] }));
                choose(1);
                say("History cleared.");
              }}
            >
              Clear history
            </ActionButton>
          ) : (
            <ActionButton
              primary
              onClick={() => {
                update((d) => merge(d, links));
                choose(0);
                setManual("");
                say("Shortlist added to saved projects.");
              }}
            >
              Add to saved projects
            </ActionButton>
          ))}
        <span role="status">{message}</span>
        {manual && active === 0 && (
          <input
            type="text"
            readOnly
            autoFocus
            aria-label="Shortlist link"
            value={manual}
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        )}
      </div>
    </aside>
  );
}
