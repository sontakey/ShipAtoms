"use client";
import { useIndex } from "@/components/useIndex";
import { ActionButton } from "@/components/ShellKit";
import { useBrowseState } from "@/components/useBrowseState";
import { useState } from "react";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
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
export default function Index({
  rows: initial,
  total,
}: {
  rows: Row[];
  total: number;
}) {
  const { data, status: notice } = useIndex<Row[]>("packs");
  const rows = data || initial;
  const [filters, update] = useBrowseState(empty),
    [count, show] = useState(24);
  const devices = [...new Set(rows.flatMap((r) => r.devices))].sort();
  function change(patch: Partial<typeof empty>) {
    update(patch, Object.keys(patch).length === 1 && "q" in patch);
    show(24);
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
      {notice(Boolean(q || device || status) || count > 24)}
      <FilterBar
        label="Filter build packs"
        reset={() => change(empty)}
        count={!data && !q && !device && !status ? total : results.length}
        term={q}
        clearSearch={() => change({ q: "" })}
        search={
          <SearchField
            label="Search build packs"
            placeholder="Search"
            value={q}
            onChange={(e) => change({ q: e.target.value })}
          />
        }
      >
        <FilterSelect
          label="Catalog device"
          placeholder="All catalog devices"
          options={devices}
          value={device}
          onSelect={(device) => change({ device })}
        />
        <FilterSelect
          options={{ "": "All", checked: "Docs checked", partial: "Partial" }}
          label="Verification"
          value={status}
          onSelect={(status) => change({ status })}
        />
      </FilterBar>
      <SectionHeading>Build packs</SectionHeading>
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
        data && <NoMatches term={q} reset={() => change(empty)} />
      )}
      {(results.length > count || (!data && total > count)) && (
        <ActionButton onClick={() => show(count + 24)}>
          Show more packs
        </ActionButton>
      )}
    </div>
  );
}
