"use client";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { useEffect, useState } from "react";
import {
  facetCounts,
  FilterBar,
  FilterSelect,
  NoMatches,
} from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { pcbTools } from "@/lib/pcb";
const facets = {
  category: "Category",
  formats: "Format",
  delivery: "Delivery",
  source: "Source access",
  filePrivacy: "File privacy",
};
const keys = Object.keys(facets) as (keyof typeof facets)[];
const options = keys.map((k) =>
  Array.from(new Set(pcbTools.flatMap((t) => t[k]))).sort(),
);
type Filters = Partial<Record<keyof typeof facets | "q", string>>;
function read() {
  const params = new URLSearchParams(location.search);
  const result: Filters = { q: params.get("q") || "" };
  keys.forEach((k, i) => {
    const v = params.get(k);
    if (v && options[i].includes(v)) result[k] = v;
  });
  return result;
}
export default function Directory() {
  const [filters, set] = useState<Filters>({});
  useEffect(() => {
    const sync = () => set(read());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function update(f: Filters) {
    set(f);
    const url = new URL(location.href);
    for (const k of [...keys, "q" as const]) {
      const value = f[k];
      if (value) url.searchParams.set(k, value);
      else url.searchParams.delete(k);
    }
    history[f.q !== filters.q ? "replaceState" : "pushState"](null, "", url);
  }
  const reset = () => update({});
  const query = filters.q?.trim().toLowerCase() || "";
  const matching = (skip?: keyof typeof facets) =>
    pcbTools.filter(
      (t) =>
        keys.every(
          (k) =>
            k === skip || !filters[k] || [t[k]].flat().includes(filters[k]),
        ) &&
        [
          t.name,
          t.summary,
          t.category,
          t.license,
          t.repoUrl,
          ...t.formats,
          ...t.delivery,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query),
    );
  const rows = matching();

  return (
    <section id="compare">
      <SectionHeading>Find a tool</SectionHeading>
      <FilterBar
        label="Compare PCB tools"
        reset={reset}
        count={rows.length}
        term={filters.q}
        clearSearch={() => update({ ...filters, q: "" })}
        search={
          <SearchField
            label="Search PCB tools"
            placeholder="Search"
            value={filters.q || ""}
            onChange={(e) => update({ ...filters, q: e.target.value })}
          />
        }
      >
        {keys.map((k, i) => (
          <FilterSelect
            key={k}
            counts={facetCounts(matching(k), (x) => x[k])}
            label={facets[k]}
            placeholder={k === "source" ? "Source" : facets[k]}
            className={filters[k] ? "pcb-selected" : undefined}
            options={options[i]}
            value={filters[k] || ""}
            onSelect={(v) => update({ ...filters, [k]: v })}
          />
        ))}
      </FilterBar>
      {rows.length === 0 ? (
        <NoMatches term={filters.q} reset={reset} />
      ) : (
        <div className="pcb-list">
          <div className="pcb-labels" aria-hidden="true">
            <span>Tool and purpose</span>
            <span>Formats</span>
            <span>Delivery and files</span>
            <span>Access and cost</span>
          </div>
          {rows.map((t) => (
            <a className="pcb-row" key={t.slug} href={t.href}>
              <span>
                <small>{t.category}</small>
                <strong>{t.name}</strong>
                <FreshnessBadge href={t.href} />
                {t.summary}
                {t.activityFlag && <b>{t.maintenance}</b>}
              </span>
              <span>
                <small>Formats</small>
                <span className="pcb-tags">
                  {t.formats.map((f) => (
                    <span key={f}>{f}</span>
                  ))}
                </span>
              </span>
              <span>
                <small>Delivery</small>
                {t.delivery.join(", ")}
                <em>Files · {t.filePrivacy}</em>
              </span>
              <span>
                <small>Access</small>
                {t.source}
                <em>Cost · {t.pricing}</em>
                <span className="pcb-open">
                  View guide <span aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
