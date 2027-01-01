"use client";
import { FreshnessBadge } from "@/components/FreshnessBadge";
import { thumbnailProps } from "@/lib/thumbnails";
import { Scene } from "./Scene";
import { useBrowseState } from "./useBrowseState";
import { CollectionNav } from "./CollectionNav";
import { facetCounts, FilterBar, FilterSelect, NoMatches } from "./Filters";
import { SearchField } from "./PageKit";
import { distinctCardLabels, type AiProject } from "@/lib/ai-categories";
import styles from "./AiCategoryCollection.module.css";

const cardId = (repo: string) => repo.toLowerCase().replace("/", "--");
const facets = ["track", "platform", "maturity", "license"] as const;
const sorts = ["Recommended", "Most stars", "Last updated", "Beginners first"];
const linkLabels: Record<string, string> = {
  "/platforms/raspberry-pi": "Raspberry Pi",
  "/software/openocd-org--openocd": "OpenOCD guide",
  "/software/open3dbuilds--open3dbuilds": "open3dbuilds guide",
  "/software/raspberrypi--debugprobe": "Pi Debug Probe",
  "/projects/pschatzmann--arduino-audio-tools": "Arduino Audio Tools",
  "/projects/shorepine--alles": "Alles synth",
  "/projects/marcel-licence--esp32_basic_synth": "ESP32 basic synth",
  "/products/raspberry-pi-pi-4-model-b": "Pi 4",
  "/products/raspberry-pi-5": "Pi 5",
  "/projects/raspberrypi--picamera2": "Picamera2",
  "/collections/ai-underwater-robots": "Underwater robots",
  "/discoveries/ardupilot--ardupilot": "ArduPilot",
  "/collections/ai-drones-rovers#mavlink--qgroundcontrol": "QGroundControl",
  "/collections/ai-precision-agriculture": "Crop monitoring",
  "/collections/ai-drones-rovers": "Drones and rovers",
  "/products/raspberry-pi-zero-2-w": "Pi Zero 2 W",
  "/products/espressif-esp32-devkitc-v4-wroom-32e": "ESP32 DevKitC",
  "/collections/ai-smart-home": "Smart home",
  "/collections/ai-lab-instruments": "Lab instruments",
  "/projects/thespaghettidetective--obico-server": "Obico server",
  "/projects/oliverbravery--printguard": "PrintGuard",
  "/projects/codeofaxel--kiln": "Kiln",
  "/projects/maxellis--orcaslicer-mcp": "OrcaSlicer MCP",
  "/projects/dmontgomery40--bambu-printer-mcp": "Bambu Printer MCP",
  "/projects/dmontgomery40--mcp-3d-printer-server": "Printer MCP",
  "/collections/ai-hardware-design#alphadl--mesh-repair-mcp": "Mesh Repair MCP",
  "/mcp": "MCP guide",
  "/pcb-tools": "PCB tools",
  "/collections/ai-hardware-design": "Hardware design",
  "/collections/edge-ai-vision": "Edge AI vision",
  "/collections/tinyml-sensors": "TinyML",
  "/collections/voice-assistants": "Voice AI",
  "/collections/open-wearables": "Wearables",
  "/collections/local-ai-devices": "Local AI",
  "/collections/esp32-s3": "ESP32-S3",
};
const labels: Record<string, string> = {
  "physical-ai": "Robot guide",
  products: "Board",
  software: "Software",
  projects: "Project",
  discoveries: "Discovery",
};
export default function AiCategoryCollection({
  current,
  firstBuild,
  steps,
  rows,
  related,
}: {
  current: string;
  firstBuild?: string;
  steps?: string[];
  rows: AiProject[];
  related: string[][];
}) {
  const [filters, change, reset] = useBrowseState<Record<string, string>>({
    q: "",
    sort: sorts[0],
    ...Object.fromEntries(facets.map((k) => [k, ""])),
  });
  const { q, sort } = filters;
  const matching = (skip?: string) =>
    rows.filter(
      (r) =>
        facets.every((k) => k === skip || !filters[k] || r[k] === filters[k]) &&
        [r.repo, r.name, r.platform, r.track, r.summary, r.start]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  const results = matching();
  if (sort === sorts[1]) results.sort((a, b) => b.stars - a.stars);
  if (sort === sorts[2])
    results.sort((a, b) => b.updated.localeCompare(a.updated));
  if (sort === sorts[3])
    results.sort((a, b) => Number(b.beginner) - Number(a.beginner));
  return (
    <section className={styles.library} data-collection={current} data-guided={steps ? "" : undefined}>
      {steps && (
        <details className={styles.path}>
          <summary>First build · {firstBuild} in {steps.length} steps</summary>
          <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
          {current === "ai-underwater-robots" && (
            <>
              <p>
                With a laptop, try the <a href="/collections/ai-underwater-robots#viame--viame">fish detector</a>. With a tethered robot, start with{" "}
                <a href="/collections/ai-underwater-robots#bluerobotics--blueos">BlueOS</a>. For a recorded mission, try{" "}
                <a href="/collections/ai-underwater-robots#rsasaki0109--aqua_localization">harbor replay</a>.
              </p>
              <p>
                <a href="https://github.com/VIAME/VIAME/tree/main/examples/object_detection">VIAME detection guide</a> ·{" "}
                <a href="https://ardupilot.org/sub/">ArduSub manual</a> ·{" "}
                <a href="https://blueos.cloud/cockpit/docs/">Cockpit setup</a> ·{" "}
                <a href="/collections/ai-drones-rovers#ardupilot--ardupilot">ArduPilot firmware</a>
              </p>
              <p>
                Licenses cover the listed software. Check model weights, training images, add-ons and hardware separately.
                FinsROV also shows a CC BY-SA 4.0 badge without specifying which design files it covers.
                BlueOS lists AGPL-3.0-only in its license identifier and GPLv3 in the opening sentence. Confirm terms before redistributing.
              </p>
            </>
          )}
          {current === "ai-precision-agriculture" && (
            <>
              <p>
                Phone and laptop? Start with <a href="#danforthcenter--plantcv">PlantCV</a>. With two ESP32 boards, try the{" "}
                <a href="#timmbogner--farm-data-relay-system">greenhouse radio test</a>. With a Pi and a probe, build a{" "}
                <a href="#kizniche--mycodo">soil log</a>.
              </p>
              <p>
                <a href="https://docs.plantcv.org/en/stable/naive_bayes_classifier/">PlantCV classifier</a> ·{" "}
                <a href="https://docs.openweedlocator.org/en/latest/hardware/index.html">OpenWeedLocator assembly</a> ·{" "}
                <a href="https://kizniche.github.io/Mycodo/8/Inputs/">Mycodo inputs</a> ·{" "}
                <a href="https://maxsitt.github.io/insect-detect-docs/">Insect Detect setup</a> ·{" "}
                <a href="https://github.com/FarmBot/farmbot-arduino-firmware">FarmBot firmware</a>
              </p>
            </>
          )}
          {current === "ai-audio-dsp" && (
            <p>
              <a href="https://daisy.audio/">Daisy documentation</a> ·{" "}
              <a href="#sdatkinson--neural-amp-modeler">Train a pedal model</a> ·{" "}
              <a href="https://github.com/sdatkinson/neural-amp-modeler/blob/main/docs/source/tutorials/gui.rst">Local training walkthrough</a> ·{" "}
              <a href="https://github.com/GuitarML/FunBox">FunBox wiring</a> ·{" "}
              <a href="https://github.com/acids-ircam/nn_tilde">nn~ for RAVE (CC BY-NC 4.0)</a> ·{" "}
              <a href="https://github.com/woosukji/ddsp-realtime/tree/main/models">DDSP model credits</a>
            </p>
          )}
        </details>
      )}
      <CollectionNav
        current={current}
        label="Related collections and platforms"
      >
        <a href="#projects">Projects</a>
        {related
          .filter(([url]) => !url.startsWith("/collections/"))
          .map(([url, label]) => (
            <a key={url} href={url}>
              {label}
            </a>
          ))}
      </CollectionNav>
      <FilterBar
        label="Browse projects"
        term={q}
        clearSearch={() => change({ q: "" })}
        reset={reset}
        count={results.length}
        total={rows.length}
        noun="projects"
        search={
          <SearchField
            label="Search projects"
            value={q}
            onChange={(e) => change({ q: e.target.value }, true)}
          />
        }
        sort={
          <FilterSelect
            label="Sort projects"
            options={sorts}
            value={sort}
            onSelect={(sort) => change({ sort })}
          />
        }
      >
        {facets.map((k) => (
          <FilterSelect
            key={k}
            label={steps && k === "platform" ? "device" : k}
            placeholder={steps && k === "platform" ? "Any device" : "Any " + k}
            options={Array.from(new Set(rows.map((r) => r[k]))).sort()}
            value={filters[k]}
            counts={facetCounts(matching(k), (r) => r[k])}
            onSelect={(v) => change({ [k]: v })}
          />
        ))}
      </FilterBar>
      <div id="projects" className={styles.grid}>
        {results.map((r, index) => (
          <article key={r.repo} id={cardId(r.repo)}>
            <div className={styles.art}>
              {steps && (
                <Scene art="featured-projects" variant="backdrop" eager={index < 3} />
              )}
              {"logo" in r && typeof r.logo === "string" && (
                <img className={styles.mark} src={r.logo} alt="" loading="lazy" />
              )}
              <img
                src={r.image}
                {...thumbnailProps(r.image)}
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                alt={
                  "imageAlt" in r && typeof r.imageAlt === "string"
                    ? r.imageAlt
                    : r.imageSource.startsWith("/products/")
                    ? "Official board reference for " + r.name
                    : r.name + " project reference"
                }
              />
              {r.repo === "OHF-Voice/piper1-gpl" && (
                <small>Compatible hardware · Raspberry Pi 4 Model B</small>
              )}
            </div>
            <div className={styles.body}>
              <small className={styles.metadata}>
                {r === rows[0] && <span>Start here</span>}
                {distinctCardLabels(r.track, r.platform).map(label => (
                  <span key={label}>{label}</span>
                ))}
              </small>
              {r.repoLabel && <div className="repoLabel">{r.repoLabel}</div>}
              <h2>{r.name}</h2>
              <p>{r.summary}</p>
              <p className={styles.hack}>
                <strong>Try it</strong> {r.start}
              </p>
              <small className={styles.metadata}>
                <span>{r.maturity}</span>
                {r.beginner && <span>Beginner-friendly</span>}
                <span>{r.stars.toLocaleString("en-US")} {r.stars === 1 ? "star" : "stars"}</span>
                <FreshnessBadge href={"/collections/"+current+"#"+cardId(r.repo)} fallback={"Pushed "+r.updated} />
              </small>
              <a href={r.licenseUrl}>{r.license}</a>
              {current === "ai-underwater-robots" && (
                <small><a href={r.imageSource}>Image by {r.repo.split("/")[0]}</a></small>
              )}
              {r.repo === "maxsitt/insect-detect" && (
                <small><a href={r.imageSource}>Photo by maxsitt (resized)</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></small>
              )}
              {r.repo === "mikekss/tymbal" && (
                <small><a href={r.imageSource}>Photo by mikekss (resized)</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
              )}
              <div className={styles.links}>
                <a href={"https://github.com/" + r.repo}>GitHub</a>
                {r.links.map((url) => (
                  <a key={url} href={url}>
                    {linkLabels[url] || labels[url.split("/")[1]]}
                  </a>
                ))}
                {"relatedRepos" in r && r.relatedRepos.map((repo) => {
                  const peer = rows.find((item) => item.repo === repo);
                  return peer && (
                    <a key={repo} href={"/collections/" + current + "#" + cardId(repo)}>
                      {peer.name}{peer.repoLabel && " · " + peer.repoLabel}
                    </a>
                  );
                })}
                {r.repo.startsWith("BasedHardware/") && (
                  <a href="/collections/open-wearables">Wearables</a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {!results.length && <NoMatches term={q} reset={reset} />}
    </section>
  );
}
