"use client";
import { CardTitle } from "./LibraryKit";
import { cardThumbnailProps } from "@/lib/thumbnails";
import { MediaCredit } from "@/components/MediaCredit";
import { cardMedia, isOwnerLogo } from "@/lib/cardMedia";
import { useBrowseState } from "@/components/useBrowseState";
import {
  facetCounts,
  FilterBar,
  FilterSelect,
  NoMatches,
} from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { illustrationFor, sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
import { exhibitIndex } from "@/lib/showcases";
import { useEffect, useState } from "react";
import { Arrow } from "./Arrow";
type Card = {
  name: string;
  href: string;
  tag: string;
  text: string;
  slug?: string;
  alt?: string;
  collection?: string;
  width?: number;
  height?: number;
  meta?: string;
};
type Entry = Card & {
  filters: Record<string, string[]>;
  values?: string[];
  stars?: number;
  pushed?: string;
};
export function BenchCard({
  item: i,
  position,
  priority = false,
}: {
  item: Card;
  position: number;
  priority?: boolean;
}) {
  const photo = cardMedia(i.href);
  return (
    <a
      className={i.collection === "microduck" ? "bc-link duckArt" : "bc-link"}
      href={i.href}
    >
      <Scene
        eager={priority}
        variant={photo ? "frame" : "tile"}
        art={
          i.slug
            ? sceneFor(i.href + " " + i.tag, position)
            : illustrationFor(position)
        }
      >
        {photo && (
          <img
            src={photo}
            data-logo={isOwnerLogo(photo) || undefined}
            {...cardThumbnailProps(photo)}
            alt={i.alt || ""}
            loading={priority ? "eager" : "lazy"}
            width={i.width || 400}
            height={i.height || 240}
          />
        )}
      </Scene>
      <MediaCredit href={i.href} src={photo} />
      <small>
        {i.tag}
        {i.slug && exhibitIndex(i.slug) >= 0 && " · Studio"}
      </small>
      <h3>
        <CardTitle>{i.name}</CardTitle> <Arrow />
      </h3>
      <p>{i.text}</p>
      {i.meta && <small>{i.meta}</small>}
    </a>
  );
}
export function BenchGrid({
  items,
  priority = false,
  actions,
}: {
  items: Card[];
  priority?: boolean;
  actions?: (item: Card) => React.ReactNode;
}) {
  return (
    <div className="bc-grid">
      {items.map((item, position) => (
        <article key={item.href}>
          <BenchCard
            item={item}
            position={position}
            priority={priority && position < 4}
          />
          {actions?.(item)}
        </article>
      ))}
    </div>
  );
}

export default function Directory({
  rows,
  labels,
}: {
  rows: Entry[];
  labels?: string[];
}) {
  const fields = Object.keys(rows[0].filters);
  const [filters, change, resetFilters] = useBrowseState<
    Record<string, string>
  >({
    q: "",
    sort: "Stars",
    ...Object.fromEntries(fields.map((k) => [k, ""])),
  });
  const { q: query, sort } = filters;
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    function read() {
      const u = new URL(location.href);
      setIds(
        [
          ...new Set(
            (u.searchParams.get("compare") || "")
              .split(",")
              .filter((id) => rows.some((r) => r.slug === id)),
          ),
        ].slice(0, 4),
      );
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [rows]);
  function update(next: string[]) {
    setIds(next);
    const u = new URL(location.href);
    if (next.length) u.searchParams.set("compare", next.join(","));
    else u.searchParams.delete("compare");
    history.pushState(null, "", u);
  }
  const selected = ids.map((id) => rows.find((r) => r.slug === id)!);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matching = (skip?: string) =>
    rows.filter(
      (r) =>
        fields.every(
          (k) => k === skip || !filters[k] || r.filters[k].includes(filters[k]),
        ) &&
        norm(
          [r.tag, r.name, r.text, ...Object.values(r.filters).flat()].join(" "),
        ).includes(norm(query)),
    );
  const results = matching();

  if (!labels)
    results.sort((a, b) =>
      sort === "Stars"
        ? b.stars! - a.stars!
        : sort === "Last push"
          ? b.pushed!.localeCompare(a.pushed!)
          : a.name.localeCompare(b.name),
    );
  return (
    <>
      <FilterBar
        label="Filter catalog"
        reset={resetFilters}
        count={results.length}
        term={query}
        clearSearch={() => change({ q: "" })}
        search={
          <SearchField
            placeholder="Search"
            value={query}
            onChange={(e) => change({ q: e.target.value }, true)}
          />
        }
        sort={
          labels ? undefined : (
            <FilterSelect
              label="Sort by"
              value={sort}
              onSelect={(sort) => change({ sort })}
              options={["Stars", "Last push", "Name"]}
            />
          )
        }
      >
        {fields.map((k) => (
          <FilterSelect
            key={k}
            counts={facetCounts(matching(k), (x) => x.filters[k])}
            label={k}
            placeholder={k}
            value={filters[k] || ""}
            options={[...new Set(rows.flatMap((r) => r.filters[k]))].sort()}
            onSelect={(value) => change({ [k]: value })}
          />
        ))}
      </FilterBar>
      {labels && ids.length > 0 && (
        <section id="comparison">
          <h2>Compare {ids.length} / 4</h2>
          <p>
            {ids.length < 2
              ? "Selected " +
                selected[0].name +
                ". Choose another board to compare."
              : "Copy the address to share this comparison."}
          </p>
          {ids.length > 1 && (
            <div className="bc-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Specification</th>
                    {selected.map((r) => (
                      <th key={r.slug}>
                        <a href={r.href}>{r.name}</a>{" "}
                        <button
                          onClick={() =>
                            update(ids.filter((i) => i !== r.slug))
                          }
                        >
                          Remove
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {labels.map((v, i) => (
                    <tr key={v}>
                      <th>{v}</th>
                      {selected.map((r) => (
                        <td key={r.slug}>{r.values![i]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <h2 className="sr-only">Catalog results</h2>
      <div className="bc-count" data-selected={ids.length > 0}>
        {!!ids.length && (
          <a href="#comparison">View comparison ({ids.length})</a>
        )}
      </div>
      {!results.length && <NoMatches term={query} reset={resetFilters} />}
      <BenchGrid
        items={results}
        priority
        actions={(r) =>
          r.slug && (
            <button
              aria-pressed={ids.includes(r.slug)}
              disabled={ids.length === 4 && !ids.includes(r.slug)}
              onClick={() =>
                update(
                  ids.includes(r.slug!)
                    ? ids.filter((x) => x !== r.slug)
                    : [...ids, r.slug!],
                )
              }
            >
              {ids.includes(r.slug) ? "Remove from comparison" : "+ Compare"}
            </button>
          )
        }
      />
    </>
  );
}
