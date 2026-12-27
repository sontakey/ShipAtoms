"use client";
import { FilterChips } from "@/components/Filters";
import { Children, useState, type ReactNode } from "react";
export default function BlogFilter({
  topics,
  children,
}: {
  topics: string[];
  children: ReactNode;
}) {
  const [topic, setTopic] = useState("All");
  return (
    <>
      <FilterChips
        label="Filter by topic"
        options={["All", "Board", "Body", "Fab"]}
        value={topic}
        onSelect={setTopic}
      >
        <span role="status">
          {topics.filter((t) => topic === "All" || topic === t).length} articles
        </span>
      </FilterChips>
      <div className={"journal-grid" + (topic === "All" ? " featured" : "")}>
        {Children.toArray(children).filter(
          (_, i) => topic === "All" || topics[i] === topic,
        )}
      </div>
    </>
  );
}
