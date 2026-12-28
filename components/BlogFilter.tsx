"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { ResultCount, FilterChips } from "@/components/Filters";
import { Children, type ReactNode } from "react";
export default function BlogFilter({
  topics,
  children,
}: {
  topics: string[];
  children: ReactNode;
}) {
  const [{ topic }, change] = useBrowseState({ topic: "All" });
  return (
    <>
      <FilterChips
        label="Filter by topic"
        options={["All", "Board", "Body", "Fab"]}
        value={topic}
        onSelect={(topic) => change({ topic })}
      >
        <ResultCount
          noun="articles"
          count={topics.filter((t) => topic === "All" || topic === t).length}
        />
      </FilterChips>
      <div className={"journal-grid" + (topic === "All" ? " featured" : "")}>
        {Children.toArray(children).filter(
          (_, i) => topic === "All" || topics[i] === topic,
        )}
      </div>
    </>
  );
}
