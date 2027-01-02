"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { SectionHeading } from "@/components/LibraryKit";
import { FilterChips } from "@/components/Filters";
import { TrendRow } from "./TrendRow";
import { useState } from "react";
import signals from "@/data/trend-signals.json";
const sources = ["All", "GitHub", "X", "Reddit", "Product Hunt", "Hacker News"];
const posts = [
  ...signals.community.map((m) => ({ ...m, detail: m.repos.join(" · ") })),
  ...signals.github.map((g) => ({
    title: g.repo,
    date: g.pushed,
    url: g.url,
    source: "GitHub",
    detail:
      g.stars.toLocaleString("en-US") +
      " stars" +
      ("checked" in g && g.checked !== signals.snapshot
        ? " · Checked " + g.checked
        : ""),
  })),
];
export default function Feed() {
  const [{ source }, change] = useBrowseState({ source: "All" }),
    [limit, setLimit] = useState(20);
  const items = posts.filter((m) => source === "All" || source === m.source);
  return (
    <section id="signals">
      <SectionHeading>Community signal feed</SectionHeading>
      <p>
        Snapshot {signals.snapshot}. Community links appear first, followed by
        GitHub projects in trend order. Dates show publication or last push, to
        the precision available. A mention is not an endorsement.
      </p>
      <FilterChips
        label="Filter by source"
        options={sources}
        value={source}
        onSelect={(s) => {
          change({ source: s });
          setLimit(20);
        }}
      />
      <details>
        <summary>How the spotlight rotates</summary>
        <p>
          Each repository earns the integer part of 10 × log10(stars + 1). A
          push in the last 14 UTC calendar days adds 28 points minus two per day
          of age. Each distinct community source with a dated, direct repository
          mention in that window adds 20.
        </p>
        <p>
          Broad topics and imprecise dates earn
          no bonus. Each day advances one place through the top 12 recently
          pushed projects in the current section.
        </p>
      </details>
      {items.slice(0, limit).map((item, i) => (
        <TrendRow
          key={item.url}
          rank={String(i + 1).padStart(2, "0")}
          title={item.title}
          href={item.url}
          stats={
            <>
              <strong>{item.source}</strong>
              {item.date || "Push date unknown"}
            </>
          }
        >
          <p>{item.detail}</p>
        </TrendRow>
      ))}
      {items.length > limit && (
        <button onClick={() => setLimit(limit + 40)}>Show more signals</button>
      )}
    </section>
  );
}
