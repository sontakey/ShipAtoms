"use client";
import { SaveGrid, useLists } from "@/components/Workbench";
import { Bookmark, SaveCard } from "@/components/Bookmark";
import { ProjectReturn } from "@/components/ProjectReturn";
import { useIndex } from "@/components/useIndex";
import { CardTitle } from "@/components/LibraryKit";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { isOwnerLogo } from "@/lib/cardMedia";
import { cardThumbnailProps } from "@/lib/thumbnails";
import { Breadcrumb, PageHero, SearchField } from "@/components/PageKit";
import Atlas from "./Atlas";
import { CollectionNav } from "@/components/CollectionNav";
import { MediaCredit } from "@/components/MediaCredit";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { illustrationFor, sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import { exhibitIndex } from "@/lib/showcases";
import { useState, useEffect } from "react";
import {
  norm,
  facets,
  readState,
  match,
  query,
  type Item,
  type State,
  type Key,
} from "@/lib/filters";
export default function Explorer({
  items: initial,
  total,
  labels,
  collection,
  trends,
  embedded = false,
}: {
  trends?: React.ReactNode;
  embedded?: boolean;
  collection?: { slug: string; name: string; summary: string; filter: State };
  items: Item[];
  total: number;
  labels: Record<Key, Record<string, string>>;
}) {
  const { data, status } = useIndex<Item[]>(
    total <= initial.length
      ? ""
      : collection
        ? "collection-" + collection.slug
        : "catalog",
  );
  const items = data || initial;
  const batch = embedded ? 9 : 36;
  const [s, set] = useState<State>({}),
    [limit, show] = useState(batch);
  useEffect(() => {
    function sync() {
      set(readState(location.search));
      show(batch);
    }
    sync();
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, [batch]);
  function update(next: State, replace = false) {
    const q = query(next);
    history[replace ? "replaceState" : "pushState"](
      null,
      "",
      location.pathname + (q ? "?" + q : "") + location.hash,
    );
    set(next);
    show(batch);
  }
  const { saved } = useLists();
  const [only, setOnly] = useState(false);
  const bookmarks = new Set(saved);
  const pool = only ? items.filter((x) => bookmarks.has(x.href)) : items;
  function reset() {
    setOnly(false);
    update({});
  }
  const rows = pool.filter((x) => match(x, s));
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
  // Only advance the decorative sequence for cards without a verified image.
  let illustration = 0;
  return (
    <div className={embedded ? "unified" : "wrap unified"}>
      {!embedded && (
        <>
          <Breadcrumb
            parent={collection ? ["/collections", "Collections"] : undefined}
          >
            {collection?.name ?? "Catalog"}
          </Breadcrumb>
          {!collection && (
            <ProjectReturn
              items={items}
              filters={s}
              count={data ? rows.length : undefined}
            />
          )}
          <PageHero
            art="featured-collections"
            summary={
              collection?.summary ??
              "Filter by chip, platform or project type to find hardware and the code that runs on it."
            }
          >
            {collection?.name ?? "Unified catalog"}
          </PageHero>
        </>
      )}
      <CollectionNav current={collection?.slug} label="Catalog destinations">
        <a href="/catalog#atlas">Project map</a>
        <a href="/physical-ai">Physical AI</a>
        {collection && (
          <a href={"/catalog?" + query(collection.filter)}>
            View collection in catalog
          </a>
        )}
        <a href="/showcase">Hardware studio</a>
        <a href="/pcb-tools">PCB viewers and converters</a>

        <a href="/microduck">Microduck in 3D</a>
        <a href="/compare/ai-schematic-generators">AI schematic generators</a>
        <a href="/badges">Creator badges</a>
      </CollectionNav>
      {trends}
      {status(only || Boolean(query(s)) || limit > batch)}
      <FilterBar
        label="Browse catalog"
        count={!only && !data && !query(s) ? total : rows.length}
        reset={reset}
        summaryAction={
          <div className="saved-filter">
            <button
              type="button"
              aria-pressed={only}
              onClick={() => {
                setOnly(!only);
                show(batch);
              }}
            >
              <Bookmark saved={only} /> Saved only
              {saved.length
                ? " · " + items.filter((x) => bookmarks.has(x.href)).length
                : ""}
            </button>
            {only && (
              <button type="button" onClick={reset}>
                Reset
              </button>
            )}
          </div>
        }
        term={s.q}
        clearSearch={() => update({ ...s, q: "" })}
        search={
          <SearchField
            value={s.q || ""}
            onChange={(e) => update({ ...s, q: e.target.value }, true)}
          />
        }
        sort={
          <FilterSelect
            label="Sort"
            value={s.sort || ""}
            placeholder="Popular"
            options={{ newest: "Newest", az: "A–Z" }}
            onSelect={(sort) => update({ ...s, sort })}
          />
        }
      >
        {(["type", "device", "chip", "brand", "topic", "license"] as Key[]).map(
          (k) => {
            const counts = new Map<string, number>();
            for (const x of pool)
              if (match(x, s, k))
                for (const v of x[k]) counts.set(v, (counts.get(v) || 0) + 1);
            return (
              <FilterSelect
                key={k}
                label={facets[k]}
                placeholder="All"
                value={s[k] || ""}
                onSelect={(v) => update({ ...s, [k]: v })}
                counts={Object.fromEntries(counts)}
                options={Object.fromEntries(
                  Object.entries(labels[k])
                    .filter(([v]) => counts.has(v) || s[k] === v)
                    .sort((a, b) => a[1].localeCompare(b[1])),
                )}
              />
            );
          },
        )}
      </FilterBar>
      {!only && !embedded && !collection && (
        <Atlas
          rows={rows}
          items={items}
          labels={labels}
          state={s}
          filter={update}
        />
      )}
      {(data || total === initial.length) &&
        !rows.length &&
        (only ? (
          <div className="saved-empty">
            <p role="status">
              {saved.length
                ? "No saved projects match this view."
                : "No saved projects yet."}{" "}
              Use the bookmark on a project card to save it here.
            </p>
            <button type="button" onClick={reset}>
              Show all results
            </button>
          </div>
        ) : (
          <NoMatches term={s.q} reset={reset} />
        ))}
      <SaveGrid className="uGrid">
        {rows.slice(0, limit).map((x, position) => (
          <SaveCard key={x.href} path={x.href} name={x.name}>
            <a
              className={
                x.topic.includes("microduck") ? "uCard duckArt" : "uCard"
              }

              href={x.href}
            >
              <Scene
                eager={!embedded && position < 3}
                art={
                  x.image
                    ? sceneFor(x.href, position)
                    : illustrationFor(illustration++)
                }
                variant={x.image ? "frame" : "tile"}
              >
                {x.image && (
                  <img
                    width={460}
                    height={250}
                    loading={!embedded && position < 3 ? "eager" : "lazy"}
                    src={x.image}
                    data-logo={isOwnerLogo(x.image) || undefined}
                    {...cardThumbnailProps(x.image)}
                    alt=""
                  />
                )}
              </Scene>
              <MediaCredit href={x.href} src={x.image} />
              <small>
                {labels.type[x.type[0]]}
                {x.score > 0 && x.type[0] !== "hardware"
                  ? " / " + x.score.toLocaleString("en-US") + " stars"
                  : ""}
              </small>
              <h2>
                <CardTitle>{x.name}</CardTitle>
                {x.href.startsWith("/products/") &&
                  exhibitIndex(x.href.slice(10)) >= 0 && (
                    <small> · Studio</small>
                  )}
              </h2>
              <p>{x.summary}</p>
              <FreshnessBadge href={x.href} />
            </a>
          </SaveCard>
        ))}
      </SaveGrid>
      {(rows.length > limit || (!data && total > limit)) && (
        <button onClick={() => show(limit + batch)}>Show more</button>
      )}
    </div>
  );
}
