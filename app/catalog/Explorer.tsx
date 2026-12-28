"use client";
import { MediaCredit } from "@/components/MediaCredit";
import { NoMatches } from "@/components/Filters";
import { PageHero, SearchField, SectionNav } from "@/components/PageKit";
import { illustrationFor, sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import { exhibitIndex } from "@/lib/showcases";
import { useState, useEffect } from "react";
import {
  norm,
  keys,
  facets,
  hubs,
  readState,
  match,
  query,
  type Item,
  type State,
  type Key,
} from "@/lib/filters";
export default function Explorer({
  items,
  labels,
  collection,
}: {
  collection?: {name: string; summary: string; filter: State};
  items: Item[];
  labels: Record<Key, Record<string, string>>;
}) {
  const [s, set] = useState<State>({}),
    [limit, show] = useState(36),
    [open, toggle] = useState(false);
  useEffect(() => {
    function sync() {
      set(readState(location.search));
      show(36);
    }
    sync();
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, []);
  function update(next: State, replace = false) {
    const q = query(next);
    history[replace ? "replaceState" : "pushState"](
      null,
      "",
      location.pathname + (q ? "?" + q : ""),
    );
    set(next);
    show(36);
  }
  const rows = items.filter((x) => match(x, s));
  // Keep direct device matches ahead of widely used dependencies.
  const term = norm(
    s.q || items.find((x) => x.href === "/products/" + s.device)?.name || "",
  );
  if (!s.sort && term) {
    const relevance = (x: Item) =>
      Number(norm(x.name).includes(term)) + Number(norm(x.name) === term);
    rows.sort((a, b) => relevance(b) - relevance(a));
  }
  if (s.sort === "az") rows.sort((a, b) => a.name.localeCompare(b.name));
  if (s.sort === "newest") rows.sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="wrap unified">
      <PageHero art="featured-collections" summary={collection?.summary ?? "Filter by chip, platform or project type to find hardware and the code that runs on it."}>{collection?.name ?? "Unified catalog"}</PageHero>
      <SectionNav label="Catalog destinations">
        <a href="/physical-ai">Physical AI</a>
        {collection && <a href={"/catalog?" + query(collection.filter)}>View collection in catalog</a>}
        <a href="/showcase">Hardware studio</a>
        <a href="/pcb-tools">PCB viewers and converters</a>
        <a href="/collections">Collections</a>
        <a href="/microduck">Microduck in 3D</a>
        {hubs.map((h) => (
          <a key={h.slug} href={"/collections/" + h.slug}>
            {h.name}
          </a>
        ))}
      <a href="/compare/ai-schematic-generators">AI schematic generators</a><a href="/badges">Creator badges</a></SectionNav>
      <div className="uBar">
        <SearchField
          placeholder="Search devices, projects, repositories and articles"
          value={s.q || ""}
          onChange={(e) => update({ ...s, q: e.target.value }, true)}
        />
        <select
          aria-label="Sort"
          value={s.sort || ""}
          onChange={(e) => update({ ...s, sort: e.target.value })}
        >
          <option value="">Popular</option>
          <option value="newest">Newest</option>
          <option value="az">A–Z</option>
        </select>
      </div>
      <button
        className="uToggle"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        Filters {open ? "−" : "+"}
      </button>
      <div className="uLayout">
        <aside className={open ? "visibleFilters" : ""}>
          {keys.map((k) => {
            const counts = new Map<string, number>();
            for (const x of items)
              if (match(x, s, k))
                for (const v of x[k]) counts.set(v, (counts.get(v) || 0) + 1);
            return (
              <label key={k}>
                {facets[k]}
                <select
                  value={s[k] || ""}
                  onChange={(e) => update({ ...s, [k]: e.target.value })}
                >
                  <option value="">All</option>
                  {Object.entries(labels[k])
                    .filter(([v]) => counts.has(v) || s[k] === v)
                    .sort((a, b) => a[1].localeCompare(b[1]))
                    .map(([v, l]) => (
                      <option key={v} value={v}>
                        {l} ({counts.get(v) || 0})
                      </option>
                    ))}
                </select>
              </label>
            );
          })}
        </aside>
        <div>
          <div className="uLinks">
            <strong aria-live="polite">{rows.length} results</strong>
            {(["q", ...keys] as const).map(
              (k) =>
                s[k] && (
                  <button key={k} onClick={() => update({ ...s, [k]: "" })}>
                    {k === "q" ? s.q : labels[k][s[k]!] || s[k]} ×
                  </button>
                ),
            )}
            <button onClick={() => update({})}>Clear all</button>
          </div>
          {!rows.length && <NoMatches reset={()=>update({})}/>}
          <div className="uGrid">
            {rows.slice(0, limit).map((x, position) => (
              <a className={x.topic.includes("microduck") ? "uCard duckArt" : "uCard"} key={x.href} href={x.href}>
                <Scene eager={position < 3} art={x.image ? sceneFor(x.href, position) : illustrationFor(position)} variant={x.image ? "frame" : "tile"}>
                  {x.image && <img width={460} height={250} loading={position < 3 ? "eager" : "lazy"} src={x.image} alt="" />}
                </Scene>
                <MediaCredit href={x.href} src={x.image} />
            <small>
                  {labels.type[x.type[0]]}
                  {x.score > 0 && x.type[0] !== "hardware"
                    ? " / " + x.score.toLocaleString("en-US") + " stars"
                    : ""}
                </small>
                <h2>{x.name}{x.href.startsWith("/products/") && exhibitIndex(x.href.slice(10)) >= 0 && <small> · Studio</small>}</h2>
                <p>{x.summary}</p>
              </a>
            ))}
          </div>
          {rows.length > limit && (
            <button onClick={() => show(limit + 36)}>Show more</button>
          )}
        </div>
      </div>
    </div>
  );
}
