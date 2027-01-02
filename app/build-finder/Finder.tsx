"use client";
import { useIndex } from "@/components/useIndex";
import { useBrowseState } from "@/components/useBrowseState";
import { useEffect, useState } from "react";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { SearchField } from "@/components/PageKit";
import { NoMatches, FilterBar, FilterSelect } from "@/components/Filters";
import {
  orders,
  restore,
  save,
  results,
  compare,
  type Build,
  type Inventory,
} from "@/lib/finder";
const popular = [
  "m5stack-stackchan",
  "pollen-robotics-microduck",
  "espressif-esp32-devkitc-v4-wroom-32e",
  "arduino-uno-r3",
  "raspberry-pi-pico",
  "seeed-studio-xiao-esp32s3",
  "waveshare-esp32-s3-zero",
  "m5stack-core2",
];
const titles: Record<string, string> = {
  lessons: "Interactive lessons",
  ready: "Ready to try",
  near: "One part away",
  direct: "In the project documentation",
  related: "Related device projects",
  software: "Software to explore",
  family: "Chip family only",
};
const hints: Record<string, string> = {
  lessons: "Experiment in the browser before changing your hardware.",
  ready:
    "Required hardware selected. Check your revision and wiring before powering up.",
  near: "Each experiment needs one more item, shown below.",
  direct:
    "The profile or build configuration mentions your hardware. Check revisions and additional parts.",
  related:
    "These catalog links can include ports and alternatives. Check the listed hardware before building.",
  software:
    "Explore a driver, firmware or tool linked to your device. Check its platform and dependencies.",
  family:
    "The chip matches a catalog tag or profile. Board support and parts are unverified.",
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function Results({
  items,
  data,
  order,
}: {
  items: Build[];
  data: Inventory;
  order: string;
}) {
  const [limit, show] = useState(6);
  const label = (id: string) => data.labels[id] || id.replaceAll("_", " ");
  return (
    <>
      <CardGrid
        items={[...items]
          .sort((a, b) => compare(a, b, order))
          .slice(0, limit)
          .map((b) => {
            const photo = data.devices.find((d) => d.id === b.parts[0]);
            return {
              title: b.name,
              href: b.href,
              image: b.image || photo?.image,
              art: "manufacturing",
              meta: b.minutes
                ? "Est. " +
                  (b.level === 1 ? "Beginner" : "Intermediate") +
                  " · " +
                  (b.minutes <= 15 ? "10–20" : "20–45") +
                  " min"
                : "Difficulty and time unknown",
              description: (
                <>
                  <b>
                    {b.missing
                      ? "Missing: " + label(b.missing)
                      : b.reason || "Documented example"}
                  </b>
                  <br />
                  {b.parts.map(label).join(" + ")}
                  <br />
                  {b.missing && b.reason === "I2C adaptation"
                    ? "Open the Adafruit sketch to check the address and libraries."
                    : b.note}
                </>
              ),
            };
          })}
      />
      {items.length > limit && (
        <button className="reveal" onClick={() => show(limit + 6)}>
          Show {Math.min(items.length - limit, 6)} more · {items.length - limit}{" "}
          left
        </button>
      )}
    </>
  );
}
export default function Finder({ data: initialData }: { data: Inventory }) {
  const { data: extra, status } =
    useIndex<Pick<Inventory, "leads" | "libraries">>("finder");
  const data = { ...initialData, ...extra };
  const { devices, groups, aliases, labels, legacy } = data;
  const [owned, set] = useState<string[]>([]),
    [error, warn] = useState(false),
    [limit, show] = useState(12);
  const [{ q: query, brand, sort: order }, change] = useBrowseState({
    q: "",
    brand: "Popular",
    sort: orders[0],
  });
  const sort = (sort: string) => change({ sort });
  useEffect(() => {
    const url = new URL(location.href),
      device = url.searchParams.get("device");
    let initial: string[] = [];
    try {
      initial = restore(
        window.localStorage,
        [
          ...devices.map((d) => d.id),
          ...Object.values(groups).flat(),
          ...legacy,
        ],
        aliases,
      );
    } catch {
      warn(true);
    }
    if (device && devices.some((d) => d.id === device)) {
      initial = [...new Set([...initial, device])];
      url.searchParams.delete("device");
      history.replaceState(history.state, "", url);
      try {
        save(window.localStorage, initial);
      } catch {
        warn(true);
      }
    }
    set(initial);
  }, [initialData]);
  function update(next: string[]) {
    set(next);
    try {
      save(window.localStorage, next);
      warn(false);
    } catch {
      warn(true);
    }
  }
  function clear() {
    change({ q: "", brand: "Popular" });
    show(12);
  }
  function reset() {
    update([]);
    clear();
    sort(orders[0]);
  }
  function chip(id: string, photo = false) {
    const active = owned.includes(id),
      d = photo && devices.find((x) => x.id === id);
    return (
      <button
        key={id}
        aria-pressed={active}
        onClick={() =>
          update(active ? owned.filter((x) => x !== id) : [...owned, id])
        }
      >
        {d && (
          <img src={d.image} loading="lazy" width="120" height="84" alt="" />
        )}
        <span>
          {active ? "− " : "+ "}
          {labels[id] || id.replaceAll("_", " ")}
        </span>
      </button>
    );
  }
  const term = norm(query);
  const matches = (id: string) =>
    norm((labels[id] || "") + " " + id).includes(term);
  const boards = term
    ? devices.filter((d) => matches(d.id)).map((d) => d.id)
    : brand === "Popular"
      ? popular
      : devices
          .filter((d) => brand === "All devices" || d.brand === brand)
          .map((d) => d.id);
  const sections = results(data, owned, order);
  const visible = Object.entries(groups).map(([label, list]) => ({
    label,
    list: list.filter(matches),
  }));
  const shown = Object.entries(sections).filter(([, list]) => list.length);
  return (
    <div className="finder">
      <SectionHeading
        id="bench"
        meta={owned.length + " selected"}
        action={<button onClick={reset}>Reset bench</button>}
      >
        My bench
      </SectionHeading>
      {owned.length > 0 && (
        <div className="tray">
          {owned.map((id) => chip(id))}
          <a href="#results">See results ↓</a>
        </div>
      )}
      {error && (
        <p role="status">
          Storage unavailable or unreadable. Your selections may only last until
          reload.
        </p>
      )}
      {status(owned.length > 0)}
      <FilterBar
        label="Find hardware"
        reset={clear}
        count={boards.length}
        term={query}
        clearSearch={() => clear()}
        search={
          <SearchField
            label="Search hardware"
            placeholder="Search"
            value={query}
            onChange={(e) => {
              change({ q: e.target.value }, true);
              show(12);
            }}
          />
        }
      >
        <FilterSelect
          label="Browse by brand"
          value={brand}
          options={[
            "Popular",
            "All devices",
            ...Array.from(new Set(devices.map((d) => d.brand))).sort(),
          ]}
          onSelect={(v) => {
            change({ q: "", brand: v });
            show(12);
          }}
        />
      </FilterBar>
      <div className="device-grid">
        {boards.slice(0, limit).map((id) => chip(id, true))}
      </div>
      {boards.length > limit && (
        <button className="reveal" onClick={() => show(limit + 12)}>
          More devices · {boards.length - limit} left
        </button>
      )}
      <p className="caption">
        Catalog photos · {devices.length} devices · Selections saved in this
        browser
      </p>
      {visible.map(({ label, list }) =>
        list.length ? (
          <details
            key={label}
            open={!!term || label === "Sensors & modules" ? true : undefined}
          >
            <summary>
              {label} · {list.length}
              {label === "Chip families" ? " · verification only" : ""}
            </summary>
            <div className="tray">{list.map((id) => chip(id))}</div>
          </details>
        ) : null,
      )}
      {term && !boards.length && !visible.some((g) => g.list.length) && (
        <NoMatches term={query} reset={clear} />
      )}
      <div id="results">
        <SectionHeading
          meta={
            owned.length
              ? sections.ready.length +
                " ready · " +
                sections.near.length +
                " one part away"
              : "Choose a starting point"
          }
        >
          Build ideas
        </SectionHeading>
        <FilterBar
          label="Sort results"
          reset={() => sort(orders[0])}
          sort={
            <FilterSelect
              label="Sort by difficulty or build time"
              value={order}
              options={orders}
              onSelect={sort}
            />
          }
        />
      </div>
      <details>
        <summary>How matches and estimates work</summary>
        <p>
          Each recipe assumes a computer, power, a data cable, installed tools,
          headers and jumpers. Pi 5 also needs boot media with Raspberry Pi OS.
        </p>
        <p>
          For I2C adaptations, use an Adafruit breakout that matches the host’s
          supply and logic voltage, with level shifting for 5 V hosts. Match the
          example’s address and install its libraries. The sketch uses the
          board’s Arduino core and I2C bus. We haven’t bench-tested these
          combinations.
        </p>
        <p>
          Allow about 10–20 minutes for a built-in LED or color demo, 20–45 for
          wiring, configuring a display or reading a sensor. These are editorial
          estimates for the first check. Unknowns sort last, alphabetically.
          Catalog relationships and profile mentions never count as complete
          recipes.
        </p>
      </details>
      {!owned.length ? (
        <>
          <p>
            Try a starter pair. Select one of these benches to explore its
            experiments and project notes.
          </p>
          <div className="tray">
            {[
              [popular[2], "BME280"],
              [popular[3], "MPU6050"],
              [popular[4], "BMP280"],
            ].map((pair) => (
              <button
                key={pair[0]}
                onClick={() => {
                  clear();
                  update(pair);
                }}
              >
                {labels[pair[0]]} + {pair[1]}
              </button>
            ))}
          </div>
          <Results
            items={[
              data.experiments[3],
              data.experiments[6],
              {
                ...data.examples[0],
                parts: [popular[2], "BME280"],
                reason: "I2C adaptation",
              },
            ]}
            {...{ data, order }}
          />
        </>
      ) : (
        <>
          <nav className="result-nav" aria-label="Matching sections">
            {shown.map(([id, list]) => (
              <a key={id} href={"#" + id}>
                {titles[id]} · {list.length}
              </a>
            ))}
          </nav>
          {!sections.ready.length && (
            <p>
              No complete recipe for this selection yet. Explore the matches
              below or add hardware.
            </p>
          )}
          {shown.map(([id, list]) => (
            <section key={id} className={"finder-" + id}>
              <SectionHeading id={id} meta={list.length}>
                {titles[id]}
              </SectionHeading>
              <p>{hints[id]}</p>
              <Results
                key={owned.join("|") + order}
                items={list}
                {...{ data, order }}
              />
            </section>
          ))}
        </>
      )}
    </div>
  );
}
