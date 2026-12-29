"use client";
import { useIndex } from "@/components/useIndex";
import { SearchField } from "./PageKit";
import { FilterSelect } from "./Filters";
import { useState } from "react";
import { Featured } from "./Featured";
import type { Listing } from "@/lib/sharing";
export function BadgePicker({
  items: initial,
  total,
}: {
  total: number;
  items: Pick<Listing, "name" | "slug" | "href">[];
}) {
  const { data, status } = useIndex<typeof initial>("badges");
  const items = data || initial;
  const [query, search] = useState(""),
    [slug, select] = useState("");
  const matches = items.filter((p) =>
    (p.name + " " + p.slug).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const p = matches.find((p) => p.slug === slug) || matches[0];
  return (
    <div className="workbench">
      {status(!!query)}
      <label className="grid gap-2">
        Search by project or owner
        <SearchField
          label="Search by project or owner"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            select("");
          }}
          placeholder="Try RuView"
        />
      </label>
      {p ? (
        <>
          <label className="grid gap-2 mt-4">
            Choose a project ({!data && !query ? total : matches.length})
            <FilterSelect
              label="Choose a project"
              value={p.slug}
              onSelect={select}
              options={Object.fromEntries(
                matches.map((m) => [m.slug, m.name + " / " + m.slug]),
              )}
            />
          </label>
          <a href={p.href}>View {p.name}</a>
          <Featured
            key={p.slug}
            slug={p.slug}
            name={p.name}
            url={"https://shipatoms.com" + p.href}
          />
        </>
      ) : (
        <p>
          No matching build. <a href="/submit">Submit your project</a>.
        </p>
      )}
    </div>
  );
}
