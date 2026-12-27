"use client";
import { SearchField, NoMatches } from "@/components/PageKit";
import { sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import { Arrow } from "./Arrow";
import { useState } from "react";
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
  const [kind, choose] = useState("All"),
    [topic, pick] = useState("All"),
    [query, search] = useState("");
  const found = rows.filter(
    (r) =>
      (kind === "All" || r.kind === kind) &&
      (topic === "All" || r.topic === topic) &&
      [r.name, r.summary, ...r.authors]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="grid gap-3 my-8 md:grid-cols-[2fr_1fr_1fr]">
        <SearchField
          className="study-control"
          label="Search research"
          placeholder="Title, author or keyword"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {(["kind", "topic"] as const).map((field) => (
          <select
            key={field}
            className="study-control"
            aria-label={field}
            value={field === "kind" ? kind : topic}
            onChange={(e) => (field === "kind" ? choose : pick)(e.target.value)}
          >
            <option value="All">
              {field === "kind" ? "All types" : "All topics"}
            </option>
            {[...new Set(rows.map((r) => r[field]))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        ))}
      </div>
      <small role="status">
        {found.length} of {rows.length} records
      </small>{" "}
      ·{" "}
      <button
        onClick={() => {
          choose("All");
          pick("All");
          search("");
        }}
      >
        Reset filters
      </button>
      {!found.length && <NoMatches />}
      <div className="grid gap-4 mt-6 md:grid-cols-2">
        {found.map((r, position) => (
          <a className="study-card" key={r.slug} href={"/research/" + r.slug}>
            <Scene art={position % 2 ? "research" : sceneFor(r.topic+" "+r.slug, position)} />
            <small>
              {r.kind} / {r.topic} / {r.date}
            </small>
            <h3>{r.name} <Arrow /></h3>
            <span>{r.summary}</span>
          </a>
        ))}
      </div>
    </>
  );
}
