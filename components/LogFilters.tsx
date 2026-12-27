"use client";
import { useState, useEffect } from "react";
import { FilterBar, FilterSelect, NoMatches } from "./Filters";
import { SearchField } from "./PageKit";
import { CardGrid, SectionHeading } from "./LibraryKit";
import type { logCard } from "@/lib/build-logs";
const empty = { q: "", device: "", type: "", outcome: "" };
const keys = ["device", "type", "outcome"] as const;
type Run = ReturnType<typeof logCard> & {
  device: string;
  type: string;
  outcome: string;
  search: string;
};
export default function LogFilters({ runs }: { runs: Run[] }) {
  const [filters, set] = useState(empty);
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search);
      const next = { ...empty };
      for (const key of ["q", ...keys] as const)
        next[key] = params.get(key) || "";
      set(next);
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function update(next: typeof empty, typing = false) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(next))
      value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
    if (typing) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    set(next);
  }
  const items = runs.filter(
    (r) =>
      keys.every((k) => !filters[k] || filters[k] === r[k]) &&
      [r.title, r.description, r.meta, r.device, r.search]
        .join(" ")
        .toLowerCase()
        .includes(filters.q.trim().toLowerCase()),
  );
  return (
    <section id="runs">
      <FilterBar className="log-filters" label="Filter build logs">
        <SearchField
          label="Search build logs"
          placeholder="Search logs or errors"
          value={filters.q}
          onChange={(e) => update({ ...filters, q: e.target.value }, true)}
        />
        {keys.map((key) => (
          <FilterSelect
            key={key}
            label={key}
            placeholder={key === "type" ? "All test types" : "All " + key + "s"}
            options={[...new Set(runs.map((r) => r[key]))].sort()}
            value={filters[key]}
            onSelect={(value) => update({ ...filters, [key]: value })}
          />
        ))}
      </FilterBar>
      <SectionHeading meta={items.length}>Test results</SectionHeading>
      {items.length ? (
        <CardGrid items={items} />
      ) : (
        <NoMatches reset={() => update(empty)} />
      )}
    </section>
  );
}
