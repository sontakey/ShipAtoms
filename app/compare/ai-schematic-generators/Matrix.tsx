"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { FilterBar, FilterSelect } from "@/components/Filters";
import { Table } from "@/components/Table";
const headers = [
  "Tool",
  "Approach",
  "Open source / license",
  "KiCad export",
  "ERC / DRC verification",
  "Best for",
  "Real caveat",
];
const rows = [
  [
    "atopile",
    "Code-first",
    "MIT",
    "KiCad board workflow",
    "Check compiler constraints and run board DRC",
    "Reusable modules",
    "A generated board does not guarantee an editable schematic.",
  ],
  [
    "tscircuit",
    "Code-first",
    "MIT core",
    "Confirm converter support",
    "Inspect generated nets and run destination checks",
    "TypeScript components",
    "A rendered circuit can hide an incorrect pad map.",
  ],
  [
    "JITX",
    "Code-first",
    "Commercial",
    "Confirm version and format",
    "Review rules in the target editor",
    "Parametric board families",
    "Budget for learning the design language.",
  ],
  [
    "Flux",
    "AI assistant",
    "Proprietary",
    "Verify native round trip",
    "Review electrical warnings and layout rules in Flux",
    "Collaborative circuit drafts",
    "Part suggestions need a package and availability check.",
  ],
  [
    "Quilter",
    "AI layout",
    "Commercial",
    "KiCad board workflow",
    "Recheck returned layout in KiCad",
    "Placing and routing an existing design",
    "Starts downstream of schematic capture.",
  ],
  [
    "KiCad Pilot",
    "KiCad agent",
    "MIT",
    "Native plugin",
    "Review geometry and rerun KiCad DRC",
    "Placement and routing edits",
    "A legal route can still have a poor return path.",
  ],
  [
    "fabPlane",
    "KiCad agent",
    "Apache-2.0 desktop core",
    "Edits native KiCad projects",
    "Bundled routing, KiCad ERC and DRC",
    "Drafting new boards and editing existing KiCad projects",
    "Check supervised versus full mode; bridge repositories lack declared licenses.",
  ],
  [
    "Tokito MCP",
    "Parts lookup",
    "MIT",
    "Symbol and pin data only",
    "No board verification",
    "Checking a symbol before capture",
    "Pin lookup cannot verify circuit intent.",
  ],
  [
    "kicad-agent",
    "KiCad agent",
    "No license detected",
    "KiCad 9 workflow",
    "Independently rerun both checks",
    "Studying local Qwen workflows",
    "Link only. Reuse rights are unclear.",
  ],
];
export default function Matrix() {
  const [{ approach: filter, sort }, change, reset] = useBrowseState({
    approach: "",
    sort: "Tool",
  });
  const col = headers.indexOf(sort);
  return (
    <>
      <FilterBar
        label="Comparison controls"
        reset={reset}
        sort={
          <FilterSelect
            label="Sort by"
            options={headers}
            value={sort}
            onSelect={(sort) => change({ sort })}
          />
        }
        count={rows.filter((r) => !filter || r[1] === filter).length}
      >
        <FilterSelect
          label="Approach"
          placeholder="All approaches"
          options={[...new Set(rows.map((r) => r[1]))]}
          value={filter}
          onSelect={(approach) => change({ approach })}
        />
      </FilterBar>
      <Table
        headers={headers}
        rows={rows
          .filter((r) => !filter || r[1] === filter)
          .sort((a, b) => a[col].localeCompare(b[col]))}
      />
    </>
  );
}
