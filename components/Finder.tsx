"use client";
import type { Card } from "@/lib/catalog";
import { Cards } from "./Cards";
import { useEffect, useState } from "react";
export default function Finder({ items }: { items: Card[] }) {
  const [q, query] = useState(""),
    [tag, set] = useState(""),
    [chip, select] = useState(""),
    [license, legal] = useState(""),
    [n, more] = useState(12),
    [sort, order] = useState("");
  useEffect(() => {
    query(new URLSearchParams(location.search).get("q") || "");
    if (location.hash === "#search") document.getElementById("search")?.focus();
  }, []);
  const unique = (v: (string | undefined)[]) =>
    [...new Set(v.filter(Boolean) as string[])].sort();
  const tags = unique(items.flatMap((x) => x.facets || []));
  const list = items.filter(
    (c) =>
      (!tag || c.facets?.includes(tag)) &&
      (!license || c.license === license) &&
      (!chip || c.facets?.includes(chip)) &&
      q
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((t) =>
          [c.meta, c.name, c.tag, c.summary, c.license, c.facets?.join(" ")]
            .join(" ")
            .toLowerCase()
            .includes(t),
        ),
  );
  if (sort === "Stars") list.sort((a, b) => (b.stars || 0) - (a.stars || 0));
  if (sort === "A–Z") list.sort((a, b) => a.name.localeCompare(b.name));
  function filter(
    label: string,
    values: string[],
    value: string,
    fn: (s: string) => void,
  ) {
    return (
      <select
        aria-label={label}
        value={value}
        onChange={(e) => {
          fn(e.target.value);
          more(12);
        }}
      >
        <option value="">{label}</option>
        {values.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    );
  }
  return (
    <>
      <div className="filters">
        <input
          id="search"
          type="search"
          aria-label="Search catalog"
          placeholder="Search projects, tools, MCPs…"
          value={q}
          onChange={(e) => {
            query(e.target.value);
            more(12);
          }}
        />
        {filter("All filters", tags, tag, set)}
        {filter(
          "Hardware",
          tags.filter((t) => /^(ESP|PCB|CAD|KiCad|Atom-Ready)/.test(t)),
          chip,
          select,
        )}
        {filter(
          "Licenses",
          unique(items.map((x) => x.license)),
          license,
          legal,
        )}
        {filter("Featured", ["Stars", "A–Z"], sort, order)}
      </div>
      <div className="row results">
        <small aria-live="polite">{list.length} results</small>
        <button
          onClick={() => {
            query("");
            select("");
            legal("");
            order("");
            set("");
            more(12);
          }}
        >
          Reset filters
        </button>
      </div>
      <Cards items={list.slice(0, n)} />
      {n < list.length && (
        <button className="btn mt-8" onClick={() => more(n + 24)}>
          Show more ↓
        </button>
      )}
    </>
  );
}
