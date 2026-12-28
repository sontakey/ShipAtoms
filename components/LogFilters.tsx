"use client";
import { useBrowseState } from "@/components/useBrowseState";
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
  const [filters, update] = useBrowseState(empty);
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
      <FilterBar
        label="Filter build logs"
        reset={() => update(empty)}
        count={items.length}
        term={filters.q}
        clearSearch={() => update({ ...filters, q: "" })}
        search={
          <SearchField
            label="Search build logs"
            placeholder="Search"
            value={filters.q}
            onChange={(e) => update({ ...filters, q: e.target.value }, true)}
          />
        }
      >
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
      <SectionHeading>Test results</SectionHeading>
      {items.length ? (
        <CardGrid items={items} />
      ) : (
        <NoMatches term={filters.q} reset={() => update(empty)} />
      )}
    </section>
  );
}
