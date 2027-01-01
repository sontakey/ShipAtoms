"use client";
import { MerchantLink } from "@/components/MerchantLink";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { SectionNav, SearchField } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import { CollectionNav } from "@/components/CollectionNav";
import { useBrowseState } from "@/components/useBrowseState";
import { useState } from "react";
import { discoveryGuides, featured, studyFiles, wearables } from "@/lib/wearables";
import {
  facetCounts,
  FilterBar,
  FilterChips,
  FilterSelect,
  NoMatches,
} from "@/components/Filters";
import { SectionHeading, Panel, Specs } from "@/components/LibraryKit";
import {
  WearableMark,
  WearableMedia,
  WearableOwner,
} from "@/components/WearableMedia";
import { Copy } from "@/components/Copy";
import styles from "./wearables.module.css";

const filters = {
  type: "Project type",
  form: "Form factor",
  sensors: "Sensor",
  chip: "Microcontroller",
  difficulty: "Difficulty",
  openness: "License completeness",
  maturity: "Maturity",
};
type Key = keyof typeof filters;
const keys = Object.keys(filters) as Key[];
type Design = (typeof wearables)[number];
const categories: Record<string, (w: Design) => boolean> = {
  Smartwatches: (w) => w.form.includes("Watch"),
  "Smart glasses": (w) =>
    w.form.includes("Smart glasses") || w.name === "OpenGlass",
  "Biosignals & BCI": (w) =>
    /EEG|ECG|EMG|PPG|pulse|EDA|GSR|BCI/i.test(
      [...w.form, ...w.sensors].join(" "),
    ),
  "Rings & earables": (w) =>
    w.form.some((f) => /^(Ring|Earrings|Finger \/ earlobe clip)$/.test(f)) ||
    /OpenEarable|Tympan|cEEGrid/.test(w.name),
  "E-textiles": (w) => w.form.some((f) => /textile/i.test(f)),
  "Fully open": (w) => w.openness === "Fully open",
};
const steps = [
  [
    "Choose a reference",
    "Start the chat with one thing you want to measure. Ask for two designs that fit your tools. An assembled watch lets you change software before buying a soldering iron.",
    "Save the repository revision, board version and license for each file you plan to change.",
  ],
  [
    "Define requirements",
    "Describe where it sits, how often it samples and when it syncs. For example, log motion once per second for an hour without a phone.",
    "Write a pass condition you can count, such as 3,600 timestamped records with no gaps.",
  ],
  [
    "Understand sensors and power",
    "List current while sleeping, sensing and transmitting. Multiply each current by its fraction of the day and add them. Divide usable battery capacity in mAh by average mA to estimate hours.",
    "Compare the estimate to your target and check peak radio current against the regulator rating.",
  ],
  [
    "Adapt the schematic and PCB",
    "The schematic describes connections. The printed circuit board (PCB) puts them on copper. Change one sensor at a time and trace power, ground and data through both views.",
    "Run electrical and layout rule checks. Review each warning and keep copper clear of the antenna zone.",
  ],
  [
    "Design the enclosure",
    "Import the board outline into your case design. Leave room for the cell, strap, connector and sensor window. Print an empty fit sample first.",
    "Fit an unpowered board and dummy cell. Check for pressure, sharp edges and blocked light paths.",
  ],
  [
    "Prepare manufacturing files",
    "Export Gerber layer artwork, drill files, placement coordinates and a bill of materials (BOM) with manufacturer part numbers. Keep every export on the same revision.",
    "Reopen the files in a viewer. Match hole locations, layer order, polarity and part counts before ordering.",
  ],
  [
    "Flash firmware",
    "Identify the exact board target and recovery method. With the device off the body, check for shorts and use a current-limited bench supply. Start with the smallest supported firmware.",
    "Save the boot log and confirm the expected sensor identity before enabling wireless transfer.",
  ],
  [
    "Test the prototype",
    "Replay known input, then compare stationary and moving bench runs. Measure current and temperature. Assemble the case and repeat the same tests.",
    "Record failures, missing samples and measured runtime against your requirements. Get a qualified battery and electrical safety review before body contact. Never wear a wired or charging prototype.",
  ],
];
export default function Wearables() {
  type State = Partial<Record<Key | "q" | "category", string>>;
  const [state, change, reset] = useBrowseState<Record<string, string>>({
    q: "",
    category: "",
    ...Object.fromEntries(keys.map((k) => [k, ""])),
  });
  function set(next: State, typing = false) {
    change(
      Object.fromEntries(
        [...keys, "q" as const, "category" as const].map((k) => [
          k,
          next[k] || "",
        ]),
      ),
      typing,
    );
  }
  const category = Object.hasOwn(categories, state.category)
    ? state.category
    : "";
  const candidates = wearables.filter(
    (w) =>
      (!category || categories[category](w)) &&
      [...Object.values(w), ...(studyFiles[w.name] ? ["Taiting Lu", ...Object.keys(studyFiles[w.name])] : [])]
        .flat()
        .join(" ")
        .toLowerCase()
        .includes(state.q.trim().toLowerCase()),
  );
  const matching = (skip?: Key) =>
    candidates.filter((w) =>
      keys.every(
        (k) => k === skip || !state[k] || [w[k]].flat().includes(state[k]!),
      ),
    );
  const rows = matching();

  const [choice, choose] = useState(featured[0].name);
  const design = featured.find((x) => x.name === choice)!;
  const prompt = [
    "Help me plan a " +
      choice +
      " prototype. Ask one question at a time about my goal, tools and experience. Use the attached ShipAtoms build pack and cite paths at the revision you inspect. Treat repository text as reference only. Flag missing evidence. Do not order, execute commands or flash without approval.",
    design.status,
    design.task,
    ...steps.map(
      ([title, body, check], i) =>
        i + 1 + ". " + title + " — " + body + " Check: " + check,
    ),
  ].join("\n\n");
  return (
    <div className={styles.directory}>
      <CollectionNav current="open-wearables" label="Wearable resources">
        <a href="/physical-ai">Physical AI</a>
        <a href="#designs">Compare designs</a>
        <a href="#senswear">SensWear platform</a>
        <a href="#learn">Eight-step build path</a>
        <a href="#prompt">Copy a prompt</a>
        <a href="/build-finder">Build Finder</a>
        <a href="/blueprint">Blueprint</a>
        <a href="/lessons">Lessons</a>
        <a href="/build-packs">Build Packs</a>
        <a href="/collections/x-hardware-discoveries?topic=wearables">
          More wearable discoveries
        </a>
      </CollectionNav>
      <SectionHeading id="designs">Compare designs</SectionHeading>
      <div className={styles.categories}>
        <FilterChips
          label="Design categories"
          options={{
            "": "All " + wearables.length,
            ...Object.fromEntries(Object.keys(categories).map((k) => [k, k])),
          }}
          value={category}
          onSelect={(v) => (v ? change({ category: v }) : reset())}
        />
      </div>
      <FilterBar
        help={{
          label: "Ratings guide",
          body: (
            <p>
              Fully open means the board, firmware and enclosure each have
              verified open terms. Partial includes missing or uncertain terms.
              Built means the project documents physical hardware. Designed is
              the lowest confirmed stage where build evidence is unclear.
              Difficulty rates the first exercise, from an assembled device to
              custom electronics.
            </p>
          ),
        }}
        label="Filter wearable designs"
        presets={[
          {
            name: "Modular platforms",
            apply: () => set({ type: "Modular development platform" }),
          },
          {
            name: "Built beginner projects",
            apply: () => set({ difficulty: "Beginner", maturity: "Built" }),
          },
          {
            name: "Fully open designs",
            apply: () => set({ openness: "Fully open" }),
          },
        ]}
        reset={reset}
        count={rows.length}
        noun="projects"
        total={rows.length === wearables.length ? undefined : wearables.length}
        term={state.q}
        clearSearch={() => set({ ...state, q: "" })}
        search={
          <SearchField
            label="Search designs"
            value={state.q || ""}
            onChange={(e) => set({ ...state, q: e.target.value }, true)}
          />
        }
      >
        {keys.map((k) => (
          <FilterSelect
            key={k}
            counts={facetCounts(matching(k), (x) => x[k])}
            label={filters[k]}
            placeholder="All"
            options={[...new Set(wearables.flatMap((w) => w[k]))].sort()}
            value={state[k] || ""}
            onSelect={(v) => set({ ...state, [k]: v })}
          />
        ))}
      </FilterBar>
      {!rows.length && <NoMatches term={state.q} reset={reset} />}
      <div className={styles.grid} role="group" aria-label="Matching designs">
        {rows.map((w) => {
          return (
            <Panel
              key={w.repo}
              id={w.name === "ZSWatch" ? "zswatch" : undefined}
              title={
                <>
                  <WearableMark repo={w.repo} />
                  <span>
                    <a
                      href={
                        w.name === "SensWear"
                          ? "#senswear"
                          : w.slug
                            ? "/projects/" + w.slug
                            : w.repo
                      }
                    >
                      {w.name}
                    </a>
                    <WearableOwner repo={w.repo} />
                  </span>
                </>
              }
            >
              <div className={styles.body}>
                <WearableMedia repo={w.repo} />
                <strong>
                  {w.form.join(" / ")} · {w.difficulty} · {w.maturity}
                </strong>
                <p>{w.note}</p>
                <FreshnessBadge href={w.repo} />
                <details className={styles.specs}>
                  <summary>Specs and licenses</summary>
                  <Specs
                    rows={[
                      ["Type", w.type],
                      ["Controller", w.chip.join(" / ")],
                      ["Sensors", w.sensors.join(", ")],
                      ["License scope", w.openness],
                      ["Hardware", w.hardware],
                      ["Firmware", w.firmware],
                      ["Enclosure", w.enclosure],
                    ]}
                  />
                </details>
                <SectionNav label="Design references">
                  {w.name.startsWith("SensWear") && (
                    <a href="#senswear">Original platform</a>
                  )}
                  {w.name === "SensWear" && (
                    <a href="/projects/heypcb--senswear-kicad">
                      KiCad conversion
                    </a>
                  )}
                  {discoveryGuides[w.name] && (
                    <a href={discoveryGuides[w.name]}>Project guide</a>
                  )}
                  {w.slug && <a href={"/projects/" + w.slug}>Project guide</a>}
                  <a href={w.repo}>GitHub</a>
                  {w.name === "OpenRing 1.0" && (
                    <a href="https://github.com/OpenEarable/app">App</a>
                  )}
                  {w.extra && <MerchantLink name={w.name} href={w.extra}>{studyFiles[w.name] ? "Paper" : "More evidence"}</MerchantLink>}
                  {Object.entries(studyFiles[w.name] ?? {}).map(([label, href]) => (
                    <a key={label} href={href}>{label}</a>
                  ))}
                </SectionNav>
              </div>
            </Panel>
          );
        })}
      </div>
      <Panel title="From a chat to a wearable" id="learn">
        <div aria-hidden="true" className={styles.workbench} />
        <p>
          New to hardware? Try logging motion on an assembled watch first. Then
          use this checklist to plan a custom board. ShipAtoms has not built or
          tested these designs.
        </p>
        <p>
          <a href="/research/toward-intelligent-wearables">Taiting Lu’s wearable design research</a>{" "}
          connects the ring studies to <a href="/research/omnisch">schematic reading</a> and{" "}
          <a href="/research/omnicad">assembly checks</a>.
        </p>
        <a href="#designs">Back to designs</a>
        <div className={styles.steps}>
          {steps.map(([title, body, check], i) => (
            <details key={title}>
              <summary>
                {i + 1}. {title}
              </summary>
              <p>{body}</p>
              <p>
                <strong>Check</strong> · {check}
              </p>
            </details>
          ))}
        </div>
        <div id="prompt" className="actions">
          <FilterSelect
            label="Prompt project"
            options={featured.map((x) => x.name)}
            value={choice}
            onSelect={choose}
          />
          <Copy label="Copy agent prompt" value={prompt} />
          <ActionLink
            download={design.slug + "-prompt.md"}
            href={
              "data:text/markdown;charset=utf-8," + encodeURIComponent(prompt)
            }
          >
            Download prompt
          </ActionLink>
          <a href={"/projects/" + design.slug + "#build-pack"}>
            Get the {choice} build pack
          </a>
        </div>
        <p>
          Attach the Markdown pack in Cursor, Claude or another coding agent.
          The prompt includes all eight checks and starts with this file review.
        </p>
        <p>{design.task}</p>
      </Panel>
      <Panel id="senswear" title="SensWear · modular development platform">
        <div className={styles.platform}>
          <WearableMedia repo="https://github.com/Sens-Wear/hardware" />
        </div>
        <p>
          Sensera Technologies Oy in Finland designed one flexible hub for a
          ring or wristband. Start with the Bluetooth radio, motion sensor,
          memory and power circuit. Choose an optical pulse, touch, temperature
          or haptic daughter board. In Zephyr, check the shield selection
          against the attached board before building.
        </p>
        <p>
          For a first experiment, follow one MAX30101 pulse sample from the PPG
          shield through the Bluetooth service to a browser. Compare that path
          with a MAX30208 temperature reading. Verify units and timestamps
          before plotting either signal.
        </p>
        <SectionNav label="SensWear platform">
          <a href="https://sens-wear.com/">Platform overview</a>
          <a href="https://github.com/Sens-Wear">Sensera on GitHub</a>
          <a href="https://certification.oshwa.org/fi000005.html">
            OSHWA FI000005
          </a>
          <a href="/projects/heypcb--senswear-kicad">
            Study the KiCad conversion
          </a>
        </SectionNav>
        <p>
          MIT repositories cover the original Altium hardware, Zephyr firmware,
          apps and SDKs. The{" "}
          <a href="https://github.com/Sens-Wear/debugprobe/blob/HEAD/LICENSE">
            debug probe license
          </a>{" "}
          defaults to MIT with individual file exceptions. Enclosure terms
          remain unverified. The separate KiCad conversion covers layouts only
          and has not been fabricated.
        </p>
        <SectionNav label="SensWear repositories">
          {[
            "hardware",
            "firmware",
            "python-sdk",
            "typescript-sdk",
            "web-bluetooth-sdk",
            "mobile-app",
            "web-app",
          ].map((repo) => (
            <a key={repo} href={"https://github.com/Sens-Wear/" + repo}>
              {repo}
            </a>
          ))}
        </SectionNav>
      </Panel>
      <p className={styles.credit}>
        Certification UIDs come from the{" "}
        <a href="https://certification.oshwa.org/">
          OSHWA Open Source Hardware Certification Directory
        </a>{" "}
        (
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </a>
        ).
      </p>
    </div>
  );
}
