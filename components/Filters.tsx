"use client";
import { track } from "@/lib/analytics";
import { ActionButton } from "@/components/ShellKit";
import {
  Children,
  isValidElement,
  useRef,
  useMemo,
  useEffect,
  useState,
  type ReactNode,
  type ReactElement,
} from "react";
import { SearchField } from "./PageKit";
import { recovery } from "@/lib/recovery";
import { SearchSignal } from "./SearchSignal";

export function facetCounts<T>(
  rows: T[],
  values: (row: T) => string | string[],
) {
  const result: Record<string, number> = Object.create(null);
  for (const row of rows)
    for (const v of new Set([values(row)].flat()))
      result[v] = (result[v] || 0) + 1;
  return result;
}

type SelectProps = {
  label: string;
  options: string[] | Record<string, string>;
  value: string;
  onSelect: (value: string) => void;
  placeholder?: string;
  className?: string;
  id?: string;
  counts?: Record<string, number>;
};
function entries(options: SelectProps["options"]): [string, string][] {
  return Array.isArray(options)
    ? options.map((v) => [v, v])
    : Object.entries(options);
}
export function FilterSelect({
  label,
  options,
  value,
  onSelect,
  placeholder,
  className,
  id,
  counts,
}: SelectProps) {
  return (
    <select
      id={id}
      className={className}
      aria-label={label}
      value={value}
      onChange={(e) => {
        const value = e.target.value;
        if (e.target.closest(".browse-sort") || /sort|order/i.test(label))
          track("sort_change", { sort_by: value });
        else track("filter_apply", { filter_name: label, filter_value: value });
        onSelect(value);
      }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {entries(options).map(([v, name]) => (
        <option key={v} value={v}>
          {name}
          {counts ? " (" + (counts[v] || 0) + ")" : ""}
        </option>
      ))}
    </select>
  );
}
export function ResultCount({
  count,
  noun = "results",
}: {
  count: number;
  noun?: string;
}) {
  return (
    <small role="status" aria-live="polite">
      {count} {count === 1 ? noun.replace(/s$/, "") : noun}
    </small>
  );
}
export function ActiveFilters({
  items,
  reset,
}: {
  items: { label: string; name: string; remove: () => void }[];
  reset: () => void;
}) {
  if (!items.length) return null;
  return (
    <div className="browse-active">
      {items.map(({ label, name, remove }) => (
        <button
          type="button"
          key={label}
          aria-label={"Remove " + label + ": " + name}
          onClick={remove}
        >
          {name} ×
        </button>
      ))}
      <button type="button" onClick={reset}>
        Clear all
      </button>
    </div>
  );
}
function Glyph({ sort = false }: { sort?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d={
          sort
            ? "M7 20V4L3 8M7 4l4 4m6-4v16l-4-4m4 4 4-4"
            : "M3 7h4m6 0h8M3 17h8m6 0h4M7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0m4 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0"
        }
      />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="10" cy="10" r="6.7" />
      <path d="m15 15 6 6" />
    </svg>
  );
}
function FacetGroup({
  options,
  value,
  onSelect,
  label,
  counts,
  placeholder,
}: SelectProps) {
  const [text, search] = useState(""),
    [expanded, expand] = useState(false);
  const all = entries(options),
    initial = placeholder ? "" : (all[0]?.[0] ?? "");
  const choices = all.filter(([v]) => v !== initial);
  if (counts) choices.sort(([a], [b]) => (counts[b] || 0) - (counts[a] || 0));
  const matches = choices.filter(([, name]) =>
    name.toLowerCase().includes(text.trim().toLowerCase()),
  );
  const visible = expanded || text ? matches : matches.slice(0, 6);
  const selected = choices.find(([v]) => v === value);
  if (!text && selected && !visible.includes(selected)) visible.push(selected);
  if (!choices.length) return null;
  return (
    <section className="facet" role="group" aria-label={label}>
      <div className="facet-title">
        <strong>{label}</strong>
        {value !== initial && (
          <button type="button" onClick={() => onSelect(initial)}>
            Clear
          </button>
        )}
      </div>
      {choices.length > 8 && (
        <div className="browse-search">
          <SearchIcon />
          <SearchField
            label={"Find " + label}
            placeholder={"Find " + label.toLowerCase()}
            value={text}
            onChange={(e) => search(e.target.value)}
          />
          {text && (
            <button
              type="button"
              aria-label={"Clear " + label + " search"}
              onClick={() => search("")}
            >
              ×
            </button>
          )}
        </div>
      )}
      <div className="facet-options">
        {visible.map(([v, name]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => {
              const next = value === v ? initial : v;
              track("filter_apply", { filter_name: label, filter_value: next });
              onSelect(next);
            }}
          >
            <span>
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                stroke="currentColor"
                fill="none"
                strokeWidth="2.2"
              >
                <path d="M2 8l4 4 8-9" />
              </svg>
              {name}
            </span>
            {counts && <small>{counts[v] || 0}</small>}
          </button>
        ))}
      </div>
      {!matches.length && (
        <small role="status" aria-live="polite">
          No options found
        </small>
      )}
      {!text && choices.length > 6 && (
        <button
          className="facet-more"
          type="button"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          {expanded ? "Show fewer" : "Show all " + choices.length}
        </button>
      )}
    </section>
  );
}

export function FilterBar({
  summaryAction,
  label,
  children,
  search,
  sort,
  count,
  total,
  reset,
  noun = "results",
  term,
  clearSearch,
  presets,
  help,
}: {
  label: string;
  children?: ReactNode;
  search?: ReactNode;
  summaryAction?: ReactNode;
  sort?: ReactElement<SelectProps>;
  count?: number;
  total?: number;
  reset: () => void;
  noun?: string;
  term?: string;
  clearSearch?: () => void;
  help?: { label: string; body: ReactNode };
  presets?: { name: string; apply: () => void }[];
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false),
    [version, restart] = useState(0);
  const drag = useRef(0);
  const previous = useRef(term);
  useEffect(() => {
    if (!term?.trim()) {
      previous.current = term;
      return;
    }
    if (term === previous.current) return;
    const timer = setTimeout(() => {
      previous.current = term;
      track("search", { search_term: "redacted", results_count: count });
    }, 500);
    return () => clearTimeout(timer);
  }, [term, count]);
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement,
      old = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = old;
    };
  }, [open]);
  const fields = Children.toArray(children).filter(
    (c): c is ReactElement<SelectProps> =>
      isValidElement<SelectProps>(c) && c.type === FilterSelect,
  );
  const active = fields.flatMap(({ props: p }) => {
    const choices = entries(p.options),
      initial = p.placeholder ? "" : (choices[0]?.[0] ?? "");
    return p.value === initial
      ? []
      : [
          {
            label: p.label,
            name: choices.find(([v]) => v === p.value)?.[1] || p.value,
            remove: () => p.onSelect(initial),
          },
        ];
  });
  const chips =
    term && clearSearch
      ? [{ label: "Search", name: term, remove: clearSearch }, ...active]
      : active;
  const close = () => dialog.current?.close();
  return (
    <div className="browse" role="group" aria-label={label}>
      <div className="browse-tools">
        {search && (
          <div className="browse-search">
            <SearchIcon />
            {search}
            {term && clearSearch && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={(e) => {
                  e.currentTarget.parentElement
                    ?.querySelector("input")
                    ?.focus();
                  clearSearch();
                }}
              >
                ×
              </button>
            )}
          </div>
        )}
        {!!fields.length && (
          <button
            className="browse-trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
            ref={trigger}
            type="button"
            onClick={() => {
              dialog.current?.showModal();
              setOpen(true);
            }}
          >
            <Glyph />
            Filters{active.length ? " " + active.length : ""}
          </button>
        )}
        {sort && (
          <div
            className="browse-sort"
            title={sort.props.label}
            data-active={
              !!sort.props.value &&
              sort.props.value !==
                (sort.props.placeholder
                  ? ""
                  : entries(sort.props.options)[0]?.[0])
            }
          >
            <Glyph sort />
            <span aria-hidden="true">Sort</span>
            {sort}
          </div>
        )}
      </div>
      <dialog
        className="browse-sheet"
        ref={dialog}
        aria-label={label}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const controls = e.currentTarget.querySelectorAll<HTMLElement>(
            "button:enabled,select:enabled,input:enabled",
          );
          const first = controls[0],
            last = controls[controls.length - 1];
          if (
            e.shiftKey
              ? document.activeElement === first
              : document.activeElement === last
          ) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }}
      >
        <div className="browse-panel">
          <div
            className="browse-head"
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) {
                drag.current = e.clientY;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerUp={(e) => {
              if (
                e.currentTarget.hasPointerCapture(e.pointerId) &&
                e.clientY - drag.current > 60
              )
                close();
            }}
          >
            <strong>Filters</strong>
            <button type="button" aria-label="Close filters" onClick={close}>
              ×
            </button>
          </div>
          <div className="browse-fields" key={version}>
            {open && presets && (
              <section className="facet">
                <div className="facet-title">
                  <strong>Quick filters</strong>
                </div>
                <div className="facet-options">
                  {presets.map((p) => (
                    <button key={p.name} type="button" onClick={p.apply}>
                      {p.name}
                    </button>
                  ))}
                </div>
              </section>
            )}
            {open &&
              fields.map((field) => (
                <FacetGroup key={field.props.label} {...field.props} />
              ))}
          </div>
          <div className="browse-foot">
            <button
              type="button"
              onClick={() => {
                reset();
                restart((v) => v + 1);
              }}
            >
              Reset
            </button>
            <button type="button" onClick={close}>
              Show{" "}
              {count === undefined ? (
                "results"
              ) : (
                <ResultCount count={count} noun={noun} />
              )}
            </button>
          </div>
        </div>
      </dialog>
      {count !== undefined && (
        <div className="browse-summary">
          {total === undefined ? (
            <ResultCount count={count} noun={noun} />
          ) : (
            <small>
              <span role="status" aria-label={noun}>
                {count} of {total}
              </span>
            </small>
          )}
          {summaryAction}
          {help && (
            <details>
              <summary>{help.label}</summary>
              {help.body}
            </details>
          )}
        </div>
      )}
      <ActiveFilters items={chips} reset={reset} />
    </div>
  );
}
export function FilterChips({
  options,
  label,
  value,
  onSelect,
  children,
}: {
  options: string[] | Record<string, string>;
  label: string;
  value: string;
  onSelect: (key: string) => void;
  children?: ReactNode;
}) {
  const entries = Array.isArray(options)
    ? options.map((v) => [v, v])
    : Object.entries(options);
  return (
    <div className="filter-chips" role="group" aria-label={label}>
      {entries.map(([key, name]) => (
        <button
          type="button"
          key={key}
          aria-pressed={key === value}
          onClick={() => {
            track("filter_apply", { filter_name: label, filter_value: key });
            onSelect(key);
          }}
        >
          {name}
        </button>
      ))}
      {children}
    </div>
  );
}

export function NoMatches({
  reset,
  term = "",
  index,
}: {
  reset: () => void;
  term?: string;
  index?: string[][];
}) {
  const [rows, setRows] = useState<string[][]>([]);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(term.trim()), 150);
    return () => clearTimeout(timer);
  }, [term]);
  const load = !index && !!query;
  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    fetch("/api/search", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRows(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [load]);
  const { pages, collections } = useMemo(
    () => recovery(query, index ?? rows),
    [query, index, rows],
  );
  return (
    <div className="no-matches">
      <SearchSignal />
      <strong>No matches</strong>
      <p>Try a shorter search or start over.</p>
      <ActionButton type="button" onClick={reset}>
        {index ? "Clear search" : "Show all results"}
      </ActionButton>
      {[
        { heading: "Nearby pages", links: pages },
        { heading: "Collections", links: collections },
      ].map(({ heading, links }) =>
        links.length ? (
          <div key={heading} className="recovery-links">
            <small>{heading}</small>
            {links.map(({ label, href }) => (
              <a href={href} key={href}>
                {label}
              </a>
            ))}
          </div>
        ) : null,
      )}
    </div>
  );
}
