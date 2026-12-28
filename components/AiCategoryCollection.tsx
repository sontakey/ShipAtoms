"use client";
import { useState } from "react";
import { FilterBar, FilterSelect, NoMatches } from "./Filters";
import { SearchField, SectionNav } from "./PageKit";
import type { AiProject } from "@/lib/ai-categories";
import styles from "./AiCategoryCollection.module.css";

const facets = ["track", "platform", "maturity", "license"] as const;
const sorts = [
  "Recommended",
  "Most stars",
  "Last updated",
  "Beginners first",
];
const labels: Record<string, string> = {
  products: "Board",
  software: "Software",
  projects: "Project",
  discoveries: "Discovery",
};
export default function AiCategoryCollection({
  rows,
  related,
}: {
  rows: AiProject[];
  related: string[][];
}) {
  const [q, search] = useState("");
  const [filters, set] = useState<Record<string, string>>({});
  const [sort, order] = useState(sorts[0]);
  function reset() {
    search("");
    set({});
    order(sorts[0]);
  }
  const results = rows.filter(
    (r) =>
      facets.every((k) => !filters[k] || r[k] === filters[k]) &&
      [r.repo, r.name, r.platform, r.track, r.summary, r.start]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === sorts[1]) results.sort((a, b) => b.stars - a.stars);
  if (sort === sorts[2])
    results.sort((a, b) => b.updated.localeCompare(a.updated));
  if (sort === sorts[3])
    results.sort((a, b) => Number(b.beginner) - Number(a.beginner));
  return (
    <section className={styles.library}>
      <SectionNav label="Related collections and platforms">
        <a href="#projects">Projects</a>
        {related.map(([url, label]) => (
          <a key={url} href={url}>
            {label}
          </a>
        ))}
      </SectionNav>
      <FilterBar label="Browse projects" className={styles.tools}>
        <SearchField
          label="Search projects"
          placeholder="Search projects"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <FilterSelect
          label="Sort projects"
          options={sorts}
          value={sort}
          onSelect={order}
        />
        <details>
          <summary>
            Filters ({Object.values(filters).filter(Boolean).length})
          </summary>
          <div>
            {facets.map((k) => (
              <FilterSelect
                key={k}
                label={k}
                placeholder={"Any " + k}
                options={Array.from(new Set(rows.map((r) => r[k]))).sort()}
                value={filters[k] || ""}
                onSelect={(v) => set({ ...filters, [k]: v })}
              />
            ))}
          </div>
        </details>
        <span role="status">
          {results.length} of {rows.length}
        </span>
        <button type="button" onClick={reset}>
          Reset
        </button>
      </FilterBar>
      <div id="projects" className={styles.grid}>
        {results.map((r) => (
          <article key={r.repo}>
            <div className={styles.art}>
              <img
                src={r.image}
                alt={
                  r.imageSource.startsWith("/products/")
                    ? "Official board reference for " + r.name
                    : r.name + " project reference"
                }
              />
            </div>
            <div className={styles.body}>
              <small>
                {r === rows[0] ? "Start here · " : ""}
                {r.track} · {r.platform}
              </small>
              <h2>{r.name}</h2>
              <p>{r.summary}</p>
              <p className={styles.hack}>
                <strong>Try it</strong> {r.start}
              </p>
              <small>
                {r.maturity}
                {r.beginner ? " · Beginner-friendly" : ""} ·{" "}
                {r.stars.toLocaleString("en-US")} stars · Pushed {r.updated}
              </small>
              <a href={r.licenseUrl}>{r.license}</a>
              <div className={styles.links}>
                <a href={"https://github.com/" + r.repo}>GitHub</a>
                {r.links.map((url) => (
                  <a key={url} href={url}>
                    {labels[url.split("/")[1]]}
                  </a>
                ))}
                {r.repo.startsWith("BasedHardware/") && (
                  <a href="/collections/open-wearables">Wearables</a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {!results.length && <NoMatches reset={reset} />}
    </section>
  );
}
