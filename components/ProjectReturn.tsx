"use client";

import { useEffect, useState } from "react";
import { ResultCount } from "@/components/Filters";
import type { Item, State } from "@/lib/filters";

export function ProjectReturn({
  items,
  filters,
  count,
}: {
  items: Item[];
  filters: State;
  count?: number;
}) {
  const [source, setSource] = useState("");
  useEffect(() => {
    if (!document.referrer) return;
    const from = new URL(document.referrer);
    if (
      from.origin === location.origin &&
      from.pathname.startsWith("/projects/")
    )
      setSource(from.pathname);
  }, []);

  if (!source || filters.type !== "project") return null;
  const project = items.find(
    (item) => item.href === source && item.type.includes("project"),
  );
  if (
    !project ||
    !(["device", "chip", "topic"] as const).some((key) => {
      const value = filters[key];
      return value && project[key].includes(value);
    })
  )
    return null;

  return (
    <div className="project-return-row">
      <a className="project-return" href={project.href + "#record"}>
        <span aria-hidden="true">←</span>
        <span>Back to {project.name.split("/").pop()}</span>
      </a>
      {count != null && <ResultCount count={count} noun="projects" />}
    </div>
  );
}
