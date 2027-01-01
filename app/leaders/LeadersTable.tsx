"use client";
import { useMemo, useState } from "react";
import { FilterSelect } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import type { Leader } from "@/lib/leaders";
import styles from "./leaders.module.css";

type Row = Leader & { boards: boolean };

const sorts: Record<string, string> = {
  score: "Leader score",
  stars: "Most stars or catalog uses",
  growth: "Fastest star growth",
  updated: "Most recently pushed",
};

function fmt(n: number | null | undefined) {
  return n == null ? "n/a" : n.toLocaleString("en-US");
}
function signed(n: number | null | undefined) {
  if (n == null) return "building";
  return (n > 0 ? "+" : "") + n.toLocaleString("en-US");
}
function shortDay(d: string | null | undefined) {
  if (!d) return "";
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function Bar({ label, value }: { label: string; value: number | null }) {
  return (
    <span className={styles.bar}>
      <span>{label}</span>
      <i><b style={{ width: Math.max(0, Math.min(100, value ?? 0)) + "%" }} /></i>
      <span>{value == null ? "n/a" : Math.round(value)}</span>
    </span>
  );
}

export function LeadersTable({ rows, day }: { rows: Row[]; day: string }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("score");
  const boards = rows[0]?.boards ?? false;
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = rows.filter((r) => !needle || (r.name + " " + (r.repo ?? "") + " " + (r.brand ?? "")).toLowerCase().includes(needle));
    const val = (r: Row) =>
      sort === "stars" ? r.signals.stars ?? r.signals.catalogUses ?? -1
        : sort === "growth" ? r.signals.growth7 ?? r.signals.growthSince ?? -Infinity
          : sort === "updated" ? (r.signals.pushedAt ? Date.parse(r.signals.pushedAt) : -1)
            : r.score;
    return [...list].sort((a, b) => (sort === "score" ? a.rank - b.rank : val(b) - val(a) || a.rank - b.rank));
  }, [q, sort, rows]);
  const options = boards ? { score: sorts.score, stars: sorts.stars } : sorts;
  return (
    <>
      <div className={styles.controls}>
        <label>
          Find in this category
          <SearchField value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name" aria-label="Filter leaders by name" />
        </label>
        <FilterSelect label="Sort leaders" options={options} value={sort} onSelect={setSort} />
      </div>
      <p className={styles.count} aria-live="polite">{shown.length} of {rows.length} shown</p>
      <ol className={styles.table}>
        {shown.map((l) => {
          const s = l.signals;
          return (
            <li className={styles.entry} key={l.id}>
              <span className={styles.rank}>{l.rank}</span>
              <span className={styles.thumb}>
                {l.image ? <img src={l.image} alt="" width={64} height={64} loading="lazy" decoding="async" /> : <span>{l.name.slice(0, 1)}</span>}
              </span>
              <div>
                <h3><a href={l.href}>{l.name}</a></h3>
                <div className={styles.meta}>
                  <span className={styles.pill} data-tone="score">Score {l.score}</span>
                  {typeof l.change === "number" && l.change !== 0 && (
                    <span className={styles.pill}>{l.change > 0 ? "Up " : "Down "}{Math.abs(l.change)} since yesterday</span>
                  )}
                  {l.change === "new" && <span className={styles.pill}>New in ranking</span>}
                  {l.repo && <a className={styles.pill} href={"https://github.com/" + l.repo}>GitHub</a>}
                  {l.kind && <span className={styles.pill}>{l.kind}</span>}
                </div>
                <div className={styles.bars} aria-label="Score components">
                  <Bar label="Adoption" value={l.components.adoption} />
                  <Bar label="Momentum" value={l.components.momentum} />
                  {!boards && <Bar label="Quality" value={l.components.quality} />}
                </div>
              </div>
              <dl className={styles.signals}>
                {boards ? (
                  <>
                    <div><dt>Catalog projects</dt><dd>{fmt(s.catalogProjects)}</dd></div>
                    <div><dt>Software guides</dt><dd>{fmt(s.softwareGuides)}</dd></div>
                    <div><dt>X demo clips</dt><dd>{fmt(s.xClips)}</dd></div>
                    <div><dt>X likes / views</dt><dd>{fmt(s.xLikes)} / {fmt(s.xViews)}</dd></div>
                  </>
                ) : (
                  <>
                    <div><dt>Stars</dt><dd>{fmt(s.stars)}</dd></div>
                    <div><dt>Forks</dt><dd>{fmt(s.forks)}</dd></div>
                    <div><dt>7-day growth</dt><dd>{s.growth7 == null ? "building" : signed(s.growth7)}</dd></div>
                    <div><dt>30-day growth</dt><dd>{s.growth30 == null ? "building" : signed(s.growth30)}</dd></div>
                    <div><dt>Growth so far</dt><dd>{s.growthSince == null ? (s.growth7 != null ? "see 7-day" : "building") : signed(s.growthSince) + " since " + shortDay(s.growthSinceDay)}</dd></div>
                    <div><dt>Last push</dt><dd>{s.pushedAt ?? "n/a"}</dd></div>
                    <div><dt>Last release</dt><dd>{s.lastRelease ? s.lastRelease + " (" + s.lastReleaseAt + ")" : "none published"}</dd></div>
                    <div><dt>Downloads</dt><dd>{s.downloads ? fmt(s.downloads.count) + " / " + s.downloads.days + "d " + s.downloads.kind : "not tracked"}</dd></div>
                    {(s.xClips ?? 0) > 0 && <div><dt>X demos</dt><dd>{s.xClips} clips, {fmt(s.xViews)} views</dd></div>}
                  </>
                )}
                <div><dt>Captured</dt><dd>{day}</dd></div>
              </dl>
            </li>
          );
        })}
      </ol>
    </>
  );
}
