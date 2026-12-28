"use client";
import { HardwareThumb } from "@/components/ShellKit";
import { NoMatches } from "./Filters";
import { MediaCredit } from "./MediaCredit";
import { SearchField } from "./PageKit";
import { useEffect, useRef, useState } from "react";
export function openSearch() {
  window.dispatchEvent(new Event("open-search"));
}
export function SearchButton() {
  return (
    <button className="rail-search" onClick={openSearch}>
      Search <kbd>⌘ K</kbd>
    </button>
  );
}
export function Command() {
  const dialog = useRef<HTMLDialogElement>(null),
    field = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<typeof import("@/lib/cardMedia")>();
  const [q, query] = useState(""),
    [items, set] = useState<string[][]>([]),
    [error, fail] = useState(false),
    [active, pick] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    function show() {
      query("");
      pick(0);
      dialog.current!.showModal();
      field.current!.focus();
      if (!items.length) {
        fail(false);
        // Search stays usable even if the optional thumbnail index fails.
        import("@/lib/cardMedia").then(setMedia).catch(() => {});
        fetch("/api/search", { signal: controller.signal })
          .then((r) => r.json())
          .then(set)
          .catch(() => {
            if (!controller.signal.aborted) fail(true);
          });
      }
    }
    window.addEventListener("open-search", show);
    return () => {
      controller.abort();
      window.removeEventListener("open-search", show);
    };
  }, [items]);
  const term = q.trim().toLowerCase();
  const results = items
    .filter((item) =>
      term.split(/\s+/).every((t) => item.join(" ").toLowerCase().includes(t)),
    )
    .sort(
      (a, b) =>
        Number(b[0].toLowerCase().includes(term)) -
        Number(a[0].toLowerCase().includes(term)),
    )
    .slice(0, 12);
  return (
    <dialog
      ref={dialog}
      aria-label="Search ShipAtoms"
      className="command"
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <div>
        <div className="row">
          <SearchField
            label="Find a page"
            aria-describedby="search-selection"
            ref={field}
            placeholder="Search the hardware index"
            value={q}
            onChange={(e) => {
              query(e.target.value);
              pick(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                dialog.current?.close();
                return;
              }
              if (!results.length) return;
              if (e.key === "Enter") location.assign(results[active][1]);
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                const next =
                  (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  results.length;
                pick(next);
                document
                  .getElementById("result-" + next)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button onClick={() => dialog.current?.close()}>Esc</button>
        </div>
        <span
          className="sr-only"
          role="status"
          aria-live="polite"
          id="search-selection"
        >
          {items.length && !results.length
            ? "0 results"
            : results[active] &&
              results[active][0] +
                ", " +
                (active + 1) +
                " of " +
                results.length}
        </span>
        <div className="matches">
          {results.map(([title, url, section], i) => (
            <a
              key={url}
              id={"result-" + i}
              aria-current={i === active ? "true" : undefined}
              className={i === active ? "current" : ""}
              href={url}
            >
              <HardwareThumb src={media?.cardMedia(url)} />
              <span>
                {title}
                <MediaCredit href={url} src={media?.cardMedia(url)} />
              </span>
              <small>{section === "static" ? "index" : section}</small>
            </a>
          ))}
          {!results.length &&
            (items.length ? (
              <NoMatches
                term={q}
                index={items}
                reset={() => {
                  query("");
                  pick(0);
                  field.current?.focus();
                }}
              />
            ) : (
              <p role="status">
                {error
                  ? "Search unavailable. Try the directory."
                  : "Loading index…"}
              </p>
            ))}
        </div>
        <a
          href={
            q
              ? "/directory?q=" + encodeURIComponent(q) + "#search"
              : "/directory#search"
          }
        >
          Filter in directory →
        </a>
      </div>
    </dialog>
  );
}
