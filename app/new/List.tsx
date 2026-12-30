"use client";
import { FilterChips } from "@/components/Filters";
import { useBrowseState } from "@/components/useBrowseState";
import type { Addition } from "@/lib/new";
const kinds = ["All", "Projects", "Firmware", "Hardware", "Software"];
export default function List({ items }: { items: Addition[] }) {
  const [{ kind }, change] = useBrowseState({ kind: "All" });
  const selected = kinds.includes(kind) ? kind : "All";
  const visible = items.filter(
    (x) => selected === "All" || x.kind === selected,
  );
  return (
    <>
      <FilterChips
        label="Type of addition"
        options={kinds}
        value={selected}
        onSelect={(kind) => change({ kind })}
      />
      <ol className="my-6" aria-live="polite">
        {visible.map((x) => (
          <li key={x.href} className="border-t border-[var(--line)] py-5">
            <small>
              {x.kind} · {x.basis}{" "}
              <time dateTime={x.date || undefined}>{x.date}</time>
            </small>
            <h2 className="text-xl my-2 break-words">
              <a href={x.href}>{x.name}</a>
            </h2>
            <div className="flex flex-wrap gap-2">
              {x.specs.map((s, i) => (
                <span
                  key={i}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-sm break-all"
                >
                  {s}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
