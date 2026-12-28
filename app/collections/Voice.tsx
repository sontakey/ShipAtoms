"use client";
import voice from "./voice.module.css";
import { useEffect, useState } from "react";
import entries from "@/data/voice.json";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SectionNav, SearchField } from "@/components/PageKit";
import { SectionHeading, Panel } from "@/components/LibraryKit";
import { Copy } from "@/components/Copy";
import styles from "./wearables.module.css";
const labels = {
  group: "Project type",
  device: "Device",
  processing: "Processing",
  license: "License",
};
type Key = keyof typeof labels;
const keys = Object.keys(labels) as Key[];
const empty = { group: "", device: "", processing: "", license: "", q: "" };
const options = (key: Key) =>
  [
    ...new Set(
      entries.flatMap((x) => (key === "device" ? x.devices : [x[key]])),
    ),
  ].sort();
const prompts = [
  "Help me choose a voice project. Ask which board revision, microphone, speaker amplifier and computer I have. Compare two compatible repositories and cite the README and license. Mark unknowns and show which data leaves the room.",
  "Review my chosen revision. Draw the audio path and a pin table from the board schematic. Check supply voltage, flash size and PSRAM. Plan a microphone loopback, a push-to-talk test and a network-off test. Explain rollback before proposing any flash command. Never request secrets.",
];
export default function Voice() {
  const [filters, set] = useState(empty),
    [limit, more] = useState(18);
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search);
      const next = { ...empty, q: params.get("q") || "" };
      for (const key of keys) {
        const v = params.get(key);
        if (v && options(key).includes(v)) next[key] = v;
      }
      set(next);
      more(18);
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function change(next: typeof empty) {
    set(next);
    more(18);
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(next))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    history.replaceState(history.state, "", url);
  }
  const rows = entries.filter(
    (x) =>
      keys.every(
        (k) =>
          !filters[k] ||
          (k === "device"
            ? x.devices.includes(filters[k])
            : x[k] === filters[k]),
      ) &&
      [
        x.repo,
        x.name,
        ...x.devices,
        x.summary,
        x.explanation,
        x.processing,
        x.license,
      ]
        .join(" ")
        .toLowerCase()
        .includes(filters.q.trim().toLowerCase()),
  );
  return (
    <>
      <SectionNav label="Voice resources">
        <a href="#compare">Compare projects</a>
        <a href="#learn">First voice build</a>
        <a href="#prompts">Agent prompts</a>
        <a href="/catalog?topic=ai-voice-assistants">Catalog</a>
        <a href="/esp32-projects">ESP32 projects</a>
        <a href="/collections/stackchan">StackChan</a>
      </SectionNav>
      <div className={voice.directory}>
        <SectionHeading id="compare">Compare projects</SectionHeading>
        <p>
          On device describes the listed function. A wake detector alone cannot
          answer a question. Local server needs another machine. Hybrid combines
          local work with hosted services. Configurable means the provider
          depends on your setup.
        </p>
        <FilterBar label="Voice projects" className={styles.filters}>
          <label>
            Search
            <SearchField
              label="Search voice projects"
              placeholder="Try Whisper or Watcher"
              value={filters.q}
              onChange={(e) => change({ ...filters, q: e.target.value })}
            />
          </label>
          {keys.map((k) => (
            <label key={k}>
              {labels[k]}
              <FilterSelect
                label={labels[k]}
                placeholder="All"
                options={options(k)}
                value={filters[k]}
                onSelect={(v) => change({ ...filters, [k]: v })}
              />
            </label>
          ))}
          <button className="btn" onClick={() => change(empty)}>
            Reset
          </button>
        </FilterBar>
        <p aria-live="polite">
          {Math.min(limit, rows.length)} of {rows.length} projects
        </p>
        <div className={styles.grid}>
          {rows.slice(0, limit).map((x) => (
            <Panel key={x.slug} title={<a href={x.href}>{x.name}</a>}>
              <small>
                {x.group} · {x.license}
                {x.archived ? " · Archived" : ""}
              </small>
              <p>{x.summary}</p>
              <p>
                <strong>{x.processing}</strong> · {x.explanation}
              </p>
              <small>{x.devices.join(", ")}</small>
              <p>
                <a className="btn" href={x.href}>
                  Explore project
                </a>
              </p>
            </Panel>
          ))}
        </div>
        {!rows.length && <NoMatches reset={() => change(empty)} />}
        {limit < rows.length && (
          <button className="btn primary" onClick={() => more(limit + 18)}>
            Show more projects
          </button>
        )}
      </div>
      <SectionHeading id="learn">Your first spoken reply</SectionHeading>
      <div className={styles.grid}>
        <Panel title="1. Trace a single turn">
          <p>
            Start with a button. A wake word can replace it later.
            Speech-to-text turns your recording into words, a language model
            writes a reply and text-to-speech makes it audible. Realtime models
            may take and return audio directly.
          </p>
          <a href="/projects/raullenchai--esp32-thinks">
            See the three endpoints on Watcher
          </a>
        </Panel>
        <Panel title="2. Choose the hardware">
          <p>
            An ESP32-S3 board with a supported microphone, amplifier and speaker
            saves wiring. Match the exact revision and memory to the firmware. A
            Pi or spare computer can run larger models on your network.
          </p>
          <a href="/projects/slvdev--esp32-ai">
            Study a text-only model on ESP32
          </a>
        </Panel>
        <Panel title="3. Protect the room">
          <p>
            Ask before recording others. Map audio, transcripts and logs to each
            service. Keep keys out of source control and give the microphone a
            mute control. Disconnect internet access while keeping Wi-Fi up and
            test each stage again.
          </p>
        </Panel>
        <Panel title="4. Flash safely">
          <p>
            Back up settings and find a recovery image. Verify pin voltage,
            power and partition layout against the board documentation. Use
            stable USB power throughout flashing. Test the microphone and quiet
            playback before enabling any physical actions.
          </p>
          <a href="/esp32-build-planner">Plan an ESP32 build</a>
        </Panel>
      </div>
      <SectionHeading id="prompts">Build through chat</SectionHeading>
      <div className={styles.grid}>
        {prompts.map((value, i) => (
          <Panel key={i} title={i ? "Plan a bench test" : "Choose a project"}>
            <p>{value}</p>
            <Copy value={value} label="Copy prompt" />
          </Panel>
        ))}
      </div>
    </>
  );
}
