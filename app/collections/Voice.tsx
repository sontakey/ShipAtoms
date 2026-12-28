"use client";
import { ActionLink, ActionButton } from "@/components/ShellKit";
import { CollectionNav } from "@/components/CollectionNav";
import voice from "./voice.module.css";
import { useEffect, useMemo, useState } from "react";
import { deviceName, deviceFilters, licenseFamily } from "@/lib/voiceFilters";
import type voices from "@/data/voice.json";
import { ProjectThumb } from "@/components/ProjectThumb";
import {
  facetCounts,
  FilterBar,
  FilterSelect,
  NoMatches,
} from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { SectionHeading, Panel } from "@/components/LibraryKit";
import { Copy } from "@/components/Copy";
import styles from "./wearables.module.css";
type VoiceRow = Pick<
  (typeof voices)[number],
  | "href"
  | "repo"
  | "name"
  | "group"
  | "summary"
  | "devices"
  | "processing"
  | "explanation"
  | "license"
  | "archived"
>;

const labels = {
  group: "Project type",
  device: "Device",
  processing: "Processing",
  license: "License",
};
type Key = keyof typeof labels;
const keys = Object.keys(labels) as Key[];
const empty = { group: "", device: "", processing: "", license: "", q: "" };
const prompts = [
  "Help me choose a voice project. Ask which board revision, microphone, speaker amplifier and computer I have. Compare two compatible repositories and cite the README and license. Mark unknowns and show which data leaves the room.",
  "Review my chosen revision. Draw the audio path and a pin table from the board schematic. Check supply voltage, flash size and PSRAM. Plan a microphone loopback, a push-to-talk test and a network-off test. Explain rollback before proposing any flash command. Never request secrets.",
];
export default function Voice({ source }: { source: VoiceRow[] }) {
  const entries = useMemo(
    () =>
      source.map((x) => ({
        ...x,
        device: deviceFilters(x.devices),
        family: licenseFamily(x.license),
      })),
    [source],
  );
  const options = useMemo(
    () =>
      Object.fromEntries(
        keys.map((key) => [
          key,
          [
            ...new Set(
              entries.flatMap((x) =>
                key === "device"
                  ? x.device
                  : [key === "license" ? x.family : x[key]],
              ),
            ),
          ].sort(),
        ]),
      ),
    [entries],
  );
  const [filters, set] = useState(empty),
    [limit, more] = useState(18);
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search);
      const next = { ...empty, q: params.get("q") || "" };
      for (const key of keys) {
        const v = params.get(key);
        if (!v) continue;
        const value =
          key === "device"
            ? deviceName(v)
            : key === "license" && source.some((x) => x.license === v)
              ? licenseFamily(v)
              : v;
        if (options[key].includes(value)) next[key] = value;
      }
      set(next);
      more(18);
    }
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [source, options]);
  function change(next: typeof empty) {
    set(next);
    more(18);
    const url = new URL(location.href);
    for (const [k, v] of Object.entries(next))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    history[next.q !== filters.q ? "replaceState" : "pushState"](
      history.state,
      "",
      url,
    );
  }
  const matching = (skip?: Key) =>
    entries.filter(
      (x) =>
        keys.every(
          (k) =>
            k === skip ||
            !filters[k] ||
            (k === "device"
              ? x.device.includes(filters[k])
              : (k === "license" ? x.family : x[k]) === filters[k]),
        ) &&
        [
          x.repo,
          x.name,
          ...x.devices,
          ...x.device,
          x.summary,
          x.explanation,
          x.processing,
          x.license,
        ]
          .join(" ")
          .toLowerCase()
          .includes(filters.q.trim().toLowerCase()),
    );
  const rows = matching();

  return (
    <div className={voice.collection}>
      <CollectionNav current="voice-assistants" label="Voice resources">
        <a href="#compare">Compare projects</a>
        <a href="#learn">First voice build</a>
        <a
          href="#prompts"
          onClick={() => {
            const el = document.getElementById("prompts");
            if (el instanceof HTMLDetailsElement) el.open = true;
          }}
        >
          Agent prompts
        </a>
        <a href="/catalog?topic=ai-voice-assistants">Catalog</a>
        <a href="/esp32-projects">ESP32 projects</a>
        <a href="/physical-ai">Physical AI</a>
      </CollectionNav>
      <div className={voice.directory}>
        <SectionHeading id="compare">Compare projects</SectionHeading>
        <FilterBar
          help={{
            label: "Filter guide",
            body: (
              <p>
                Filter by the stage you want to build. A local server needs
                another machine. Hybrid setups combine local and cloud services.
                Check the exact license on each card, especially for models and
                hardware.
              </p>
            ),
          }}
          label="Voice projects"
          reset={() => change(empty)}
          count={rows.length}
          total={entries.length}
          noun="projects"
          term={filters.q}
          clearSearch={() => change({ ...filters, q: "" })}
          search={
            <SearchField
              label="Search voice projects"
              placeholder="Search"
              value={filters.q}
              onChange={(e) => change({ ...filters, q: e.target.value })}
            />
          }
        >
          {keys.map((k) => (
            <FilterSelect
              key={k}
              counts={facetCounts(matching(k), (x) =>
                k === "license" ? x.family : x[k],
              )}
              label={labels[k]}
              placeholder="All"
              options={options[k]}
              value={filters[k]}
              onSelect={(v) => change({ ...filters, [k]: v })}
            />
          ))}
        </FilterBar>{" "}
        <div className={styles.grid + " " + voice.cards}>
          {rows.slice(0, limit).map((x) => (
            <Panel key={x.href} title={<a href={x.href}>{x.name}</a>}>
              <ProjectThumb href={x.href} illustration={x.processing} />
              <small>
                {x.group} · {x.license}
                {x.archived ? " · Archived" : ""}
              </small>
              <p>{x.summary}</p>
              <p>
                <strong>{x.processing}</strong> · {x.explanation}
              </p>
              <small>
                {[...new Set(x.devices.map(deviceName))].join(", ")}
              </small>
              <p>
                <ActionLink primary href={x.href}>
                  Explore project
                </ActionLink>
              </p>
            </Panel>
          ))}
        </div>
        {!rows.length && <NoMatches reset={() => change(empty)} />}
        {limit < rows.length && (
          <ActionButton primary onClick={() => more(limit + 18)}>
            Show more projects
          </ActionButton>
        )}
      </div>
      <div className={voice.learn}>
        <Panel
          title="From wake word to spoken reply"
          id="learn"
          art="featured-collections"
        >
          <p>
            A wake word or button starts recording. Speech-to-text turns your
            question into words, a language model writes a reply and
            text-to-speech reads it aloud. Some realtime models work directly
            with audio.
          </p>
          <p>
            <strong>Try a privacy check.</strong> Keep Wi-Fi on and disconnect
            the internet. Can the device still wake, understand a question and
            speak? A local wake word only proves the first step.
          </p>
          <a href="/projects/raullenchai--esp32-thinks">
            Trace the three endpoints on SenseCAP Watcher
          </a>
        </Panel>
        <details>
          <summary>First build · Hardware, privacy and safe flashing</summary>
          <div className={styles.grid}>
            <Panel title="Choose the hardware">
              <p>
                An ESP32-S3 board with a supported microphone, amplifier and
                speaker saves wiring. Match the exact revision and memory to the
                firmware. A Pi or spare computer can run larger models on your
                network.
              </p>
              <a href="/projects/slvdev--esp32-ai">
                Study a text-only model on ESP32
              </a>
            </Panel>
            <Panel title="Protect the room">
              <p>
                Ask before recording others. Map audio, transcripts and logs to
                each service. Keep keys out of source control and give the
                microphone a mute control. Disconnect internet access while
                keeping Wi-Fi up and test each stage again.
              </p>
            </Panel>
            <Panel title="Flash safely">
              <p>
                Back up settings and find a recovery image. Verify pin voltage,
                power and partition layout against the board documentation. Use
                stable USB power throughout flashing. Test the microphone and
                quiet playback before enabling any physical actions.
              </p>
              <a href="/esp32-build-planner">Plan an ESP32 build</a>
            </Panel>
          </div>
        </details>
        <details id="prompts">
          <summary>Build through chat · Copy agent prompts</summary>
          <div className={styles.grid}>
            {prompts.map((value, i) => (
              <Panel
                key={i}
                title={i ? "Plan a bench test" : "Choose a project"}
              >
                <p>{value}</p>
                <Copy value={value} label="Copy prompt" />
              </Panel>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}
