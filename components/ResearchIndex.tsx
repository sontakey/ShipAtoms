"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { CardGrid } from "./LibraryKit";
type Row = {
  name: string;
  slug: string;
  kind: string;
  topic: string;
  summary: string;
  date: string;
  authors: string[];
};
export function ResearchIndex({ rows }: { rows: Row[] }) {
  const [{ kind, topic, q: query }, change, resetFilters] = useBrowseState({
    kind: "",
    topic: "",
    q: "",
  });
  const search = (q: string) => change({ q }, true);
  const found = rows.filter(
    (r) =>
      (kind === "" || r.kind === kind) &&
      (topic === "" || r.topic === topic) &&
      [r.name, r.summary, ...r.authors]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <FilterBar
        label="Filter research"
        reset={resetFilters}
        count={found.length}
        term={query}
        clearSearch={() => search("")}
        search={
          <SearchField
            label="Search research"
            placeholder="Search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        }
      >
        {(["kind", "topic"] as const).map((field) => (
          <FilterSelect
            key={field}
            label={field}
            value={field === "kind" ? kind : topic}
            placeholder={field === "kind" ? "All types" : "All topics"}
            onSelect={(v) => change({ [field]: v })}
            options={[...new Set(rows.map((r) => r[field]))]}
          />
        ))}
      </FilterBar>

      {!found.length && <NoMatches term={query} reset={resetFilters} />}
      <CardGrid
        items={found.map((r) => ({
          href: "/research/" + r.slug,
          title: r.name,
          meta: [r.kind, r.topic, r.date].join(" / "),
          description: r.summary,
        }))}
      />
    </>
  );
}
