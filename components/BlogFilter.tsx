"use client";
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
      <div
        className="journal-filters"
        role="group"
        aria-label="Filter by topic"
      >
        {["All", "Board", "Body", "Fab"].map((t) => (
          <button
            key={t}
            aria-pressed={topic === t}
            onClick={() => setTopic(t)}
          >
            {t}
          </button>
        ))}
        <span role="status">
          {topics.filter((t) => topic === "All" || topic === t).length} articles
        </span>
      </div>
      <div className={"journal-grid" + (topic === "All" ? " featured" : "")}>
        {Children.toArray(children).filter(
          (_, i) => topic === "All" || topics[i] === topic,
        )}
      </div>
    </>
  );
}
