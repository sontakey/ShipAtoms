"use client";
import { useState, useEffect } from "react";
import {
  FilterBar,
  FilterChips,
  FilterSelect,
  NoMatches,
} from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
type Row = {
  image?: string;
  repo: string;
  path: string;
  checked: boolean;
  description: string;
  devices: string[];
};
const empty = { q: "", device: "", status: "" };
export default function Index({ rows }: { rows: Row[] }) {
  const [filters, set] = useState(empty),
    [count, show] = useState(24);
  const devices = [...new Set(rows.flatMap((r) => r.devices))].sort();
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      set({
        q: params.get("q") || "",
        status: params.get("status") || "",
        device: params.get("device") || "",
      });
      show(24);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function change(patch: Partial<typeof empty>) {
    const next = { ...filters, ...patch };
    set(next);
    show(24);
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(next))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    history.replaceState(null, "", url);
  }
  const { q, status, device } = filters;
  const results = rows.filter(
    (r) =>
      (!device || r.devices.includes(device)) &&
      (!status || status === (r.checked ? "checked" : "partial")) &&
      [r.repo, r.description, ...r.devices]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="pack-index" id="packs">
      <FilterBar label="Filter build packs">
        <SearchField
          label="Search build packs"
          placeholder="Project or board"
          value={q}
          onChange={(e) => change({ q: e.target.value })}
        />
        <FilterSelect
          label="Catalog device"
          placeholder="All catalog devices"
          options={devices}
          value={device}
          onSelect={(device) => change({ device })}
        />
        <FilterChips
          options={{ "": "All", checked: "Docs checked", partial: "Partial" }}
          label="Verification"
          value={status}
          onSelect={(status) => change({ status })}
        />
        <button type="button" className="btn" onClick={() => change(empty)}>
          Reset
        </button>
      </FilterBar>
      <SectionHeading
        meta={<span aria-live="polite">{results.length} results</span>}
      >
        Build packs
      </SectionHeading>
      {results.length ? (
        <CardGrid
          items={results.slice(0, count).map((r) => ({
            title: r.repo,
            description: r.description,
            href: r.path + "#build-pack",
            meta: r.checked
              ? "Documentation checked"
              : "Partial · Catalog notes",
            image: r.image,
          }))}
        />
      ) : (
        <NoMatches reset={() => change(empty)} />
      )}
      {results.length > count && (
        <button className="btn" onClick={() => show(count + 24)}>
          Show more packs
        </button>
      )}
    </div>
  );
}
