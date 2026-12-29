import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import { buildIndex, highlights, search } from "@/lib/searchPalette";
import { cardMedia } from "@/lib/cardMedia";
import { HardwareThumb } from "./ShellKit";
import { MediaCredit } from "./MediaCredit";
import { SearchField } from "./PageKit";
import "./palette.css";

let cached: ReturnType<typeof buildIndex> | undefined;
export function prepare(rows: string[][]) {
  return (cached ??= buildIndex(rows));
}
const popular = [
  ["StackChan", "/collections/stackchan"],
  ["ESP32-S3", "/collections/esp32-s3"],
  ["M5Stack", "/platforms/m5stack"],
  ["Microduck", "/microduck"],
];
const quick = [
  ["Directory", "/directory"],
  ["ESP32 projects", "/esp32-projects"],
  ["Flash guides", "/how-to-flash"],
  ["Build finder", "/build-finder"],
  ["Submit", "/submit"],
];
const historyKey = "shipatoms-search";
function recent(): string[] {
  try {
    const a = JSON.parse(localStorage.getItem(historyKey) ?? "[]");
    if (Array.isArray(a))
      return a.filter((x) => typeof x === "string").slice(0, 4);
  } catch {}
  return [];
}
function icon(path: string) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
const arrow = icon("M5 12h14m-6-6 6 6-6 6");
const cube = icon("M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10");
export default function SearchPalette({
  index,
  dismiss,
}: {
  index: () => Promise<string[][]>;
  dismiss: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    field = useRef<HTMLInputElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const [q, set] = useState(""),
    [active, pick] = useState(0),
    [rows, ready] = useState(cached),
    [error, fail] = useState(false),
    [history, remember] = useState(recent);
  const term = q.trim();
  const directory = "/directory?q=" + encodeURIComponent(term) + "#search";
  const groups = useMemo(
    () => (term ? search(rows ?? [], term) : []),
    [term, rows],
  );
  const results = groups.flatMap((g) => g.hits);
  const count = term ? results.length : quick.length;
  function change(value: string) {
    set(value);
    pick(0);
    scroll.current?.scrollTo(0, 0);
    field.current?.focus();
  }
  function save(values: string[]) {
    remember(values);
    try {
      localStorage.setItem(historyKey, JSON.stringify(values));
    } catch {}
  }
  function record() {
    if (term) save([term, ...history.filter((x) => x !== term)].slice(0, 4));
  }
  useLayoutEffect(() => {
    const d = dialog.current!,
      root = document.documentElement,
      old = root.style.overflow;
    const previous = document.activeElement;
    const { scrollX: left, scrollY: top } = window;
    const restoreScroll = () =>
      window.scrollTo({ left, top, behavior: "instant" });
    root.style.overflow = "hidden";
    d.showModal();
    field.current?.focus({ preventScroll: true });
    // Native dialog focus can scroll the header into view before we focus the field.
    restoreScroll();
    const viewport = window.visualViewport;
    function resize() {
      if (!viewport) return;
      d.style.setProperty("--vh", viewport.height + "px");
      d.style.setProperty("--top", viewport.offsetTop + "px");
    }
    resize();
    viewport?.addEventListener("resize", resize);
    viewport?.addEventListener("scroll", resize);
    if (!cached)
      index()
        .then((data) => ready(prepare(data)))
        .catch(() => fail(true));
    return () => {
      viewport?.removeEventListener("resize", resize);
      viewport?.removeEventListener("scroll", resize);
      root.style.overflow = old;
      d.close();
      const target =
        previous instanceof HTMLElement &&
        previous !== document.body &&
        previous.isConnected
          ? previous
          : document.querySelector<HTMLElement>("header .search");
      target?.focus({ preventScroll: true });
      restoreScroll();
    };
  }, [index]);
  function close() {
    const d = dialog.current;
    if (!d || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return dismiss();
    const exit = d.animate(
      [{ opacity: 1 }, { opacity: 0, transform: "translateY(5px)" }],
      { duration: 95, easing: "ease-in" },
    );
    exit.onfinish = dismiss;
  }
  function option(i: number) {
    return {
      id: "result-" + i,
      role: "option",
      tabIndex: -1,
      "aria-selected": i === active,
      className: i === active ? "current" : "",
      onClick: record,
    };
  }
  let i = 0;
  return (
    <dialog
      ref={dialog}
      className="command"
      aria-label="Search ShipAtoms"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          e.preventDefault();
          dismiss();
        }
        if (e.key === "Tab") {
          const nodes = Array.from(
            dialog.current!.querySelectorAll<HTMLElement>(
              'input,button,a:not([tabindex="-1"])',
            ),
          );
          const next =
            nodes.indexOf(document.activeElement as HTMLElement) +
            (e.shiftKey ? -1 : 1);
          e.preventDefault();
          nodes[(next + nodes.length) % nodes.length].focus();
        }
      }}
    >
      <div className="palette">
        <div className="query-bar">
          {icon("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6")}
          <SearchField
            ref={field}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={count ? "result-" + active : undefined}
            aria-autocomplete="list"
            label="Search ShipAtoms"
            placeholder="Search ShipAtoms"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => change(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                e.preventDefault();
                if (count) document.getElementById("result-" + active)?.click();
                else if (term) {
                  record();
                  location.assign(directory);
                }
              }
              if (count && ["ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const next =
                  (active + count + (e.key === "ArrowUp" ? -1 : 1)) % count;
                pick(next);
                document
                  .getElementById("result-" + next)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button aria-label="Close search" onClick={close}>
            {icon("m6 6 12 12M6 18 18 6")}
          </button>
        </div>
        <span className="sr-only" role="status">
          {term && !rows
            ? error
              ? "Search unavailable"
              : "Loading"
            : count + (term ? " results shown" : " quick links")}
        </span>
        <div className="palette-scroll" ref={scroll}>
          {!term && history.length > 0 && (
            <>
              <div className="palette-heading">
                Recent searches<button onClick={() => save([])}>Clear</button>
              </div>
              <div className="suggestions">
                {history.map((h) => (
                  <button key={h} onClick={() => change(h)}>
                    {h}
                  </button>
                ))}
              </div>
            </>
          )}
          {term && !count && (
            <div className="recovery">
              <strong>
                {error
                  ? "Search unavailable"
                  : rows
                    ? "No matches found"
                    : "Loading index…"}
              </strong>
              {(error || rows) && (
                <>
                  <p>Try a device name or a shorter phrase.</p>
                  <a href={directory} onClick={record}>
                    Search directory
                  </a>
                  <a href="/submit">Submit a build</a>
                </>
              )}
            </div>
          )}
          {(!term || (!count && (rows || error))) && (
            <>
              <div className="palette-heading">Popular hardware</div>
              <div className="suggestions">
                {popular.map(([title, url]) => (
                  <a key={url} href={url}>
                    <HardwareThumb src={cardMedia(url)} />
                    {title}
                  </a>
                ))}
              </div>
            </>
          )}
          <div
            id="palette-list"
            role="listbox"
            aria-label="Destinations"
            className="matches"
          >
            {!term ? (
              <div role="group" aria-label="Quick links">
                <div className="palette-heading">Quick links</div>
                {quick.map(([title, url], j) => (
                  <a key={url} href={url} {...option(j)}>
                    {icon(
                      [
                        "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
                        "M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3",
                        "M14 2 4 14h7l-1 8 10-12h-7z",
                        "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-6-4-3 6-5 2 3-6z",
                        "M12 4v16M4 12h16",
                      ][j],
                    )}
                    <span>{title}</span>
                    {arrow}
                  </a>
                ))}
              </div>
            ) : (
              groups.map(({ name, hits }) => (
                <div key={name} role="group" aria-label={name}>
                  <div className="palette-heading">{name}</div>
                  {hits.map(({ entry: { title, url, detail } }) => {
                    const src = cardMedia(url);
                    return (
                      <a key={url} href={url} {...option(i++)}>
                        {src ? (
                          <HardwareThumb src={src} />
                        ) : (
                          <span className="mini-cube">{cube}</span>
                        )}
                        <span>
                          {highlights(title, term).map(
                            ([before, hit, after], j) => (
                              <Fragment key={j}>
                                {before}
                                {hit && <mark>{hit}</mark>}
                                {after}
                              </Fragment>
                            ),
                          )}
                          <small>{detail}</small>
                          <MediaCredit href={url} src={src} />
                        </span>
                        {arrow}
                      </a>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
        <div className="palette-foot">
          <span>
            <kbd>↑ ↓</kbd> Move <kbd>Enter</kbd> Open <kbd>Esc</kbd> Close
          </span>
          <a href={term ? directory : "/directory#search"} onClick={record}>
            Filter in directory {arrow}
          </a>
        </div>
      </div>
    </dialog>
  );
}
