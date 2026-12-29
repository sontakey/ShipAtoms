"use client";
import { useIndex } from "@/components/useIndex";
import { ActionButton } from "@/components/ShellKit";
import { useBrowseState } from "@/components/useBrowseState";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { recordEvent } from "./Events";
import type { Card } from "@/lib/catalog";
import { ranked, sorts } from "@/lib/ranking";
import { Cards } from "./Cards";
import { useEffect, useMemo, useState } from "react";
export default function Finder({
  initial,
  scope,
  priorityRow = true,
}: {
  initial: Card[];
  scope: string[];
  priorityRow?: boolean;
}) {
  const { data, status } = useIndex<Card[]>(
    scope.length > initial.length ? "directory" : "",
  );
  const items = useMemo(() => {
    if (!data) return initial;
    const lookup = new Map(data.map((x) => [x.href, x]));
    return scope.flatMap((h) => lookup.get(h) ?? []);
  }, [data, scope, initial]);
  const [{ q, tag, platform, chip, license, sort: sortKey }, change, reset] =
    useBrowseState({
      q: "",
      tag: "",
      platform: "",
      chip: "",
      license: "",
      sort: "",
    });
  const sort = sorts[Number(sortKey)] && sortKey ? sorts[Number(sortKey)] : "";
  const [n, more] = useState(12);
  const query = (q: string) => change({ q }, true);
  useEffect(() => {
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
    reset();
    more(12);
  };
  return (
    <>
      {status(
        Boolean(q || tag || platform || chip || license || sort) || n > 12,
      )}
      <FilterBar
        label="Filter projects"
        reset={resetFilters}
        count={
          !data && !q && !tag && !platform && !chip && !license
            ? scope.length
            : list.length
        }
        term={q}
        clearSearch={() => query("")}
        search={
          <SearchField
            id="search"
            placeholder="Search"
            value={q}
            onChange={(e) => {
              query(e.target.value);
              more(12);
            }}
          />
        }
        sort={filter(sorts[0], sorts.slice(1), sort, (sort) =>
          change({ sort: sort ? String(sorts.indexOf(sort)) : "" }),
        )}
      >
        {filter("All filters", tags, tag, (tag) => change({ tag }))}
        {families.length > 0 &&
          filter("Platforms", families, platform, (platform) =>
            change({ platform }),
          )}
        {filter("Hardware", hardware, chip, (chip) => change({ chip }))}
        {filter("Licenses", licenses, license, (license) =>
          change({ license }),
        )}
      </FilterBar>

      {(data || scope.length === initial.length) && !list.length && (
        <NoMatches term={q} reset={resetFilters} />
      )}
      <Cards items={list.slice(0, n)} priorityRow={priorityRow} />
      {(n < list.length || (!data && n < scope.length)) && (
        <ActionButton className="mt-8" onClick={() => more(n + 24)}>
          Show more ↓
        </ActionButton>
      )}
    </>
  );
}
