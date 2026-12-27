"use client";
import { useState } from "react";
import { FilterChips } from "@/components/Filters";
import { DailyCover } from "@/components/DailyCover";
import type { PickPreview } from "@/lib/daily";
export default function Archive({
  editions,
}: {
  editions: { date: string; items: PickPreview[] }[];
}) {
  const [category, set] = useState("All");
  const options = [
    "All",
    ...new Set(editions.flatMap((e) => e.items.map((i) => i.category))),
  ];
  return (
    <>
      <FilterChips
        label="Editions containing category"
        options={options}
        value={category}
        onSelect={set}
      />
      {editions
        .filter(
          (e) =>
            category === "All" || e.items.some((i) => i.category === category),
        )
        .map((e) => (
          <DailyCover key={e.date} {...e} />
        ))}
    </>
  );
}
