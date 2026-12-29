import type { Card } from "@/lib/catalog";
import { directory } from "@/lib";
import { ranked } from "@/lib/ranking";
import FinderClient from "./FinderClient";
const available = new Set(directory.map(item => item.href));
export default function Finder({
  items,
  priorityRow,
}: {
  items: Card[];
  priorityRow?: boolean;
}) {
  for (const item of items)
    if (!available.has(item.href)) throw Error("Missing directory entry: " + item.href);
  return (
    <FinderClient
      initial={ranked(items, "").slice(0, 12)}
      scope={items.map((x) => x.href)}
      priorityRow={priorityRow}
    />
  );
}
