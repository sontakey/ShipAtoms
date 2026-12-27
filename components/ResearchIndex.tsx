"use client";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { useState } from "react";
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
  const [kind, choose] = useState(""),
    [topic, pick] = useState(""),
    [query, search] = useState("");
  const found = rows.filter(
    (r) =>
      (kind === "" || r.kind === kind) &&
      (topic === "" || r.topic === topic) &&
      [r.name, r.summary, ...r.authors]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const resetFilters = () => {
    choose("");
    pick("");
    search("");
  };
  return (
    <>
      <FilterBar label="Filter research" className="research-filters">
        <SearchField
          label="Search research"
          placeholder="Title, author or keyword"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {(["kind", "topic"] as const).map((field) => (
          <FilterSelect
            key={field}
            label={field}
            value={field === "kind" ? kind : topic}
            placeholder={field === "kind" ? "All types" : "All topics"}
            onSelect={field === "kind" ? choose : pick}
            options={[...new Set(rows.map((r) => r[field]))]}
          />
        ))}
      </FilterBar>
      <small role="status">
        {found.length} of {rows.length} records
      </small>{" "}
      · <button onClick={resetFilters}>Reset filters</button>
      {!found.length && <NoMatches reset={resetFilters} />}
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
