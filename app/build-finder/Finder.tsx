"use client";
import { useEffect, useState } from "react";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { SearchField } from "@/components/PageKit";
import { FilterBar, FilterSelect } from "@/components/Filters";
import { orders, restore, save, match, type Build } from "@/lib/finder";
import type * as catalog from "@/lib/finder-data";
type Props = Pick<typeof catalog, "groups" | "experiments" | "leads">;
function Results({ items }: { items: Build[] }) {
  return (
    <CardGrid
      items={items.map((b) => ({
        title: b.name,
        href: b.href,
        description: (
          <>
            {b.note}
            <br />
            {b.parts.join(" + ")}
          </>
        ),
        meta:
          "Est. " +
          (b.level === 1 ? "Beginner" : "Intermediate") +
          " · " +
          b.minutes +
          " min",
      }))}
    />
  );
}
export default function Finder({ groups, experiments, leads }: Props) {
  const [owned, set] = useState<string[]>([]),
    [query, search] = useState(""),
    [order, sort] = useState(orders[0]),
    [error, warn] = useState(false);
  useEffect(() => {
    try {
      set(restore(window.localStorage, Object.values(groups).flat()));
    } catch {
      warn(true);
    }
  }, [groups]);
  function update(next: string[]) {
    set(next);
    try {
      save(window.localStorage, next);
      warn(false);
    } catch {
      warn(true);
    }
  }
  function reset() {
    update([]);
    search("");
    sort(orders[0]);
  }
  function chip(p: string) {
    const active = owned.includes(p);
    return (
      <button
        key={p}
        aria-pressed={active}
        onClick={() =>
          update(active ? owned.filter((x) => x !== p) : [...owned, p])
        }
      >
        {active ? "− " : "+ "}
        {p}
      </button>
    );
  }
  const [ready, near] = match(experiments, owned, order);
  const target = leads.filter((p) => p.targets.some((t) => owned.includes(t)));
  const family = leads.filter(
    (p) => !target.includes(p) && p.families.some((t) => owned.includes(t)),
  );
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  const visible = Object.entries(groups).map(([label, list]) => ({
    label,
    list: list.filter((p) => norm(p).includes(norm(query))),
  }));
  return (
    <div className="finder">
      <SectionHeading
        id="bench"
        meta={owned.length + " selected"}
        action={<button onClick={reset}>Reset bench</button>}
      >
        My bench
      </SectionHeading>
      <p>
        {error
          ? "Could not read or save this bench. Changes may only last until reload."
          : "Selections stay in this browser."}{" "}
        Match the model and revision printed on your board.
      </p>
      <div className="tray">
        {owned.length ? (
          owned.map(chip)
        ) : (
          <>
            <strong>Try a starter bench</strong>
            {[
              "Arduino UNO R3",
              "Raspberry Pi Pico (RP2040)",
              "BMP280",
              "XIAO ESP32S3",
            ].map(chip)}
          </>
        )}
      </div>
      <FilterBar label="Bench controls">
        <SearchField
          label="Search hardware"
          placeholder="Search boards, sensors or chips"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <FilterSelect
          label="Sort experiments"
          value={order}
          options={orders}
          onSelect={sort}
        />
      </FilterBar>
      {visible.map(({ label, list }) =>
        list.length ? (
          <details key={label} open={query.trim() ? true : undefined}>
            <summary>
              {label} · {list.length}
              {label === "Chip families" ? " · verification only" : ""}
            </summary>
            <div className="tray">{list.map(chip)}</div>
          </details>
        ) : null,
      )}
      {!visible.some((g) => g.list.length) && (
        <p>
          No device found.{" "}
          <button onClick={() => search("")}>Clear search</button>
        </p>
      )}
      <div id="results" aria-live="polite">
        <SectionHeading
          meta={
            owned.length
              ? ready.length + " ready · " + near.length + " one part away"
              : experiments.length + " experiments"
          }
        >
          {owned.length ? "Ready to try" : "Start with a small experiment"}
        </SectionHeading>
      </div>
      {!owned.length ? (
        <p>
          Preview a few builds below. Select hardware above to check your own
          bench.
        </p>
      ) : (
        !ready.length && (
          <p>
            No complete recipe yet. Check the suggestions below or add more
            hardware.
          </p>
        )
      )}
      <p>
        Assumes a computer, power, USB data cable, headers, jumpers and
        installed tools. Pi 5 needs boot media with Raspberry Pi OS. Estimates
        cover the first test. Built-in examples are generally easier than wiring
        modules or configuring displays. No physical test implied.
      </p>
      <Results
        items={
          owned.length
            ? ready
            : match(experiments, Object.values(groups).flat(), order)[0].slice(
                0,
                3,
              )
        }
      />
      {near.length > 0 && (
        <>
          <SectionHeading>One part away</SectionHeading>
          <Results items={near} />
        </>
      )}
      {[target, family].map((list, i) =>
        list.length ? (
          <section key={i}>
            <SectionHeading meta={list.length}>
              {i ? "Chip family only" : "Board configuration"} · verify first
            </SectionHeading>
            <p>
              {i
                ? "Catalog chip tags do not establish board compatibility."
                : "A build target appears in the pinned source."}{" "}
              Check revisions, pin mapping and extra parts before flashing.
              Difficulty and time unknown.
            </p>
            <ul>
              {list.map((p) => (
                <li key={p.href}>
                  <a href={p.href}>{p.name}</a> ·{" "}
                  {(i ? p.families : p.targets)
                    .filter((t) => owned.includes(t))
                    .join(", ")}
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </div>
  );
}
