"use client";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { recordEvent } from "./Events";
import type { Card } from "@/lib/catalog";
import { ranked, sorts } from "@/lib/ranking";
import { Cards } from "./Cards";
import { useEffect, useMemo, useState } from "react";
export default function Finder({
  items,
  priorityRow = true,
}: {
  items: Card[];
  priorityRow?: boolean;
}) {
  const [q, query] = useState(""),
    [tag, set] = useState(""),
    [platform, choosePlatform] = useState(""),
    [chip, select] = useState(""),
    [license, legal] = useState(""),
    [n, more] = useState(12),
    [sort, order] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    query(params.get("q") || "");
    order(sorts.slice(1)[Number(params.get("sort")) - 1] || "");
    const target = params.get("platform");
    if (target && items.some((c) => c.platforms?.includes(target)))
      choosePlatform(target);
    if (location.hash === "#search") document.getElementById("search")?.focus();
  }, []);
  const { tags, hardware, licenses, families } = useMemo(() => {
    const unique = (values: (string | undefined)[]) =>
      [...new Set(values.filter(Boolean) as string[])].sort();
    const tags = unique(items.flatMap((x) => x.facets || []));
    return {
      tags,
      families: unique(items.flatMap((x) => x.platforms || [])),
      hardware: tags.filter((t) => /^(ESP|PCB|CAD|KiCad|Atom-Ready)/.test(t)),
      licenses: unique(items.map((x) => x.license)),
    };
  }, [items]);

  const terms = q.trim().toLowerCase();
  const list = useMemo(() => {
    const words = terms.split(/\s+/);
    const matches = items.filter((c) => {
      if (platform && !c.platforms?.includes(platform)) return false;
      if (tag && !c.facets?.includes(tag)) return false;
      if (license && c.license !== license) return false;
      if (chip && !c.facets?.includes(chip)) return false;
      if (!terms) return true;
      const text = [
        c.meta,
        c.name,
        c.tag,
        c.summary,
        c.license,
        c.facets?.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return words.every((word) => text.includes(word));
    });
    return ranked(matches, sort);
  }, [items, terms, platform, tag, license, chip, sort]);
  useEffect(() => {
    if (!terms) return;
    const timer = window.setTimeout(
      () => recordEvent("directory_search", { query_length: terms.length }),
      650,
    );
    return () => window.clearTimeout(timer);
  }, [terms]);
  function filter(
    label: string,
    values: string[],
    value: string,
    fn: (s: string) => void,
  ) {
    return (
      <FilterSelect
        label={label === sorts[0] ? "Sort projects" : label}
        className={label === sorts[0] ? "projectOrder" : undefined}
        placeholder={label}
        value={value}
        options={values}
        onSelect={(next) => {
          fn(next);
          recordEvent("directory_filter", {
            filter_name: label,
            filter_value: next || "all",
          });
          more(12);
        }}
      />
    );
  }
  const resetFilters = () => {
    if (platform || tag || chip || license || sort)
      recordEvent("directory_filter", { filter_name: "reset" });
    query("");
    select("");
    choosePlatform("");
    legal("");
    order("");
    set("");
    more(12);
  };
  return (
    <>
      <FilterBar label="Filter projects" className="filters">
        <SearchField
          id="search"
          placeholder="Search projects, tools, MCPs…"
          value={q}
          onChange={(e) => {
            query(e.target.value);
            more(12);
          }}
        />
        {filter("All filters", tags, tag, set)}
        {families.length > 0 &&
          filter("Platforms", families, platform, choosePlatform)}
        {filter("Hardware", hardware, chip, select)}
        {filter("Licenses", licenses, license, legal)}
        {filter(sorts[0], sorts.slice(1), sort, order)}
      </FilterBar>
      <div className="row results">
        <small aria-live="polite">{list.length} results</small>
        <button onClick={resetFilters}>Reset filters</button>
      </div>
      {!list.length && <NoMatches reset={resetFilters} />}
      <Cards items={list.slice(0, n)} priorityRow={priorityRow} />
      {n < list.length && (
        <button className="btn mt-8" onClick={() => more(n + 24)}>
          Show more ↓
        </button>
      )}
    </>
  );
}
