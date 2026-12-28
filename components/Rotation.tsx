"use client";
import { useState, useEffect } from "react";
import { dailyWindow } from "@/lib/signals.mjs";
import { sorts } from "@/lib/ranking";
import type { Card } from "@/lib/catalog";
import { ProjectThumb } from "./ProjectThumb";
import { Scene } from "./Scene";
import { Cards } from "./Cards";
import "./rotation.css";
type Featured = {
  name: string;
  summary: string;
  photo: string;
  href: string;
  url: string;
  stars: number;
  pushed: string | null;
  mentions: { source: string; date: string; url: string }[];
};
export function Rotation({
  pool,
  snapshot,
}: {
  pool: Featured[];
  snapshot: string;
}) {
  const [day, set] = useState(Date.parse(snapshot) / 86400000);
  useEffect(() => {
    set(Math.floor(Date.now() / 86400000));
  }, []);
  const visible: Featured[] = dailyWindow(
    pool,
    day - Date.parse("2026-12-27") / 86400000,
  );
  return (
    <aside className="rotation" aria-label="Trending rotation spotlight">
      <div className="row">
        <h3>Trending spotlight</h3>
        <a href="/trends#signals">Source feed</a>
      </div>
      <p>
        Daily UTC rotation · Pushes in the 14 days ending {snapshot} · Ranked by
        stars, recency and direct mentions
      </p>
      <div className="rotationGrid">
        {/* Replace each changed slot in place, including its variable-width text nodes. */}
        {visible.map((p, slot) => (
          <article key={slot + p.href}>
            <Scene
              variant="backdrop"
              art={["projects", "software", "trends", "research"][slot % 4]}
            />
            <ProjectThumb href={p.href} fallback={p.photo} />
            <a className="spotName" href={p.href} title={p.name}>
              {p.name}
            </a>
            <p>{p.summary}</p>
            <a href={p.url}>GitHub {p.stars.toLocaleString("en-US")} stars</a>
            {p.pushed && <span>Pushed {p.pushed}</span>}
            <div>
              {p.mentions.map((m) => (
                <a key={m.url} href={m.url}>
                  {m.source} {m.date}
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}
export function HomeLibrary({ previews }: { previews: Card[][] }) {
  const [index, set] = useState(0);
  return (
    <>
      <div className="row homeOrder">
        <select
          aria-label="Sort projects"
          value={index}
          onChange={(e) => set(Number(e.target.value))}
        >
          {sorts.map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
        <a href={"/directory?sort=" + index + "#search"}>Browse all projects</a>
      </div>
      <Cards items={previews[index]} />
    </>
  );
}
