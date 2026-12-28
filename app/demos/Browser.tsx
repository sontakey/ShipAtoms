"use client";
import {
  FilterBar,
  FilterSelect,
  NoMatches,
  facetCounts,
} from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { useBrowseState } from "@/components/useBrowseState";
import { DemoCard } from "@/components/DemoCard";
import type { Demo, options as labels } from "@/lib/demos";
import s from "@/components/Demos.module.css";

export default function Browser({
  demos,
  options,
}: {
  demos: Demo[];
  options: typeof labels;
}) {
  const [state, change, reset] = useBrowseState({
    q: "",
    categories: "",
    platforms: "",
    sort: "",
  });
  const keys = ["categories", "platforms"] as const;
  const matches = (skip?: (typeof keys)[number]) =>
    demos.filter(
      (d) =>
        keys.every((k) => k === skip || !state[k] || d[k].includes(state[k])) &&
        [
          d.title,
          d.summary,
          d.detail,
          d.creatorName,
          "@" + d.creatorHandle,
          ...d.projects,
          ...keys.flatMap((k) => d[k].map((v) => options[k][v])),
        ]
          .join(" ")
          .toLowerCase()
          .includes(state.q.trim().toLowerCase()),
    );
  const rows = matches();
  if (state.sort === "new")
    rows.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  if (state.sort === "views") rows.sort((a, b) => b.views - a.views);
  return (
    <section id="videos" className={s.strip}>
      <meta name="referrer" content="same-origin" />
      <FilterBar
        label="Browse demos"
        count={rows.length}
        noun="demos"
        reset={reset}
        term={state.q}
        clearSearch={() => change({ q: "" })}
        search={
          <SearchField
            label="Search demos and builders"
            value={state.q}
            onChange={(e) => change({ q: e.target.value }, true)}
          />
        }
        sort={
          <FilterSelect
            label="Sort"
            placeholder="Featured"
            value={state.sort}
            options={{ new: "Newest", views: "Most viewed" }}
            onSelect={(sort) => change({ sort })}
          />
        }
      >
        {keys.map((k) => (
          <FilterSelect
            key={k}
            label={k === "categories" ? "Category" : "Hardware platform"}
            placeholder="All"
            options={options[k]}
            counts={facetCounts(matches(k), (d) => d[k])}
            value={state[k]}
            onSelect={(v) => change({ [k]: v })}
          />
        ))}
      </FilterBar>
      {rows.length ? (
        <div className={s.grid}>
          {rows.map((d) => (
            <DemoCard key={d.id} demo={d} />
          ))}
        </div>
      ) : (
        <NoMatches reset={reset} term={state.q} />
      )}
    </section>
  );
}
