"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { SectionHeading, CardGrid } from "@/components/LibraryKit";
import { FilterBar, FilterSelect } from "@/components/Filters";
import { useState, useEffect } from "react";
const installers = [
  [
    "ESPHome Web",
    "https://web.esphome.io/",
    "Apache-2.0",
    "ESP32 ESP32-S3 ESP32-C3 ESP32-C6 RP2040",
    "Connect an ESP device over serial. For RP2040, use ESPHome’s board-specific UF2 workflow.",
  ],
  [
    "WLED Web Installer",
    "https://install.wled.me/",
    "EUPL-1.2",
    "ESP32 ESP32-S3 ESP32-C3",
    "Install addressable LED control. Check the exact chip in the installer.",
  ],
  [
    "Meshtastic Web Flasher",
    "https://flasher.meshtastic.org/",
    "GPL-3.0",
    "ESP32 nRF52840 RP2040",
    "Choose a LoRa node and region. Some boards use a UF2 file instead of serial.",
  ],
  [
    "Tasmota Web Installer",
    "https://tasmota.github.io/install/",
    "MIT",
    "ESP32 ESP32-S3 ESP32-C3",
    "Choose the matching smart home image. Disconnect mains power.",
  ],
  [
    "Espressif ESPTool JS",
    "https://espressif.github.io/esptool-js/",
    "Apache-2.0",
    "ESP32 ESP32-S2 ESP32-S3 ESP32-C3 ESP32-C6 ESP32-H2 ESP32-P4",
    "Flash custom binaries. Use the offsets supplied by your build.",
  ],
  [
    "MicroPython Downloads",
    "https://micropython.org/download/",
    "MIT",
    "ESP32 ESP32-S2 ESP32-S3 ESP32-C3 RP2040 RP2350 STM32",
    "Download a board image and open the Python REPL after installation.",
  ],
  [
    "CircuitPython Downloads",
    "https://circuitpython.org/downloads",
    "MIT",
    "RP2040 RP2350 ESP32-S3 nRF52840",
    "Copy the matching UF2 to the bootloader drive on supported boards.",
  ],
];
const paths = [
  [
    "USB desktop dashboard",
    "Pair an ESP32-S3 with an e-paper panel or use a CYD LCD. Render one static card, add a refresh interval, then test recovery after USB power loss. Study TRMNL for e-paper updates.",
    "products software build-planner",
  ],
  [
    "Local AI voice assistant",
    "Start with an ESP32-S3-BOX-3 or XIAO ESP32S3 and external audio. Check microphone levels, connect Xiaozhi to a local server, then test mute and wake behavior against Home Assistant Voice.",
    "trends pinouts products",
  ],
  [
    "Pocket AI wearable",
    "Log one sensor on XIAO ESP32S3 Sense or nRF52840. Review Omi’s capture design, add a recording indicator and measure battery life before enclosing it.",
    "trends products software",
  ],
  [
    "Off-grid LoRa messenger",
    "Attach antennas to two supported Heltec, LilyGO or Seeed nodes. Use the Meshtastic flasher, set the legal region and range-test a private channel.",
    "products flash#installers",
  ],
  [
    "$130 open-source AI robot arm",
    "Treat $130 as an arm budget target, excluding compute. Assemble an SO-100 or SO-101, calibrate joint limits and record a LeRobot demonstration. Check model support before adding Jetson Orin Nano Super or Pi AI HAT+ 2.",
    "trends platforms",
  ],
];
export default function Flash() {
  const [serial, setSerial] = useState<boolean | null>(null),
    [{ chip }, change] = useBrowseState({ chip: "All" });
  useEffect(
    () => setSerial(typeof navigator !== "undefined" && "serial" in navigator),
    [],
  );
  return (
    <>
      <div className="box serialStatus">
        <small>USB / BROWSER CHECK</small>
        <h3>
          {serial === null
            ? "Checking Web Serial"
            : serial
              ? "Web Serial available"
              : "Web Serial unavailable"}
        </h3>
        <p>
          {serial
            ? "Connect a data cable and grant port access in the official installer. Device compatibility still depends on the board."
            : "For serial flashing, use desktop Chrome, Edge or Opera over HTTPS. UF2 downloads work without Web Serial."}
        </p>
      </div>
      <section id="installers">
        <SectionHeading>Official installers</SectionHeading>
        <FilterBar
          label="Installer filters"
          reset={() => change({ chip: "All" })}
          count={
            installers.filter(
              (x) => chip === "All" || x[3].split(" ").includes(chip),
            ).length
          }
        >
          <FilterSelect
            id="chip"
            label="Board family"
            value={chip}
            onSelect={(chip) => change({ chip })}
            options={[
              "All",
              ...new Set(installers.flatMap((x) => x[3].split(" "))),
            ]}
          />
        </FilterBar>
        <small>LINKS CHECKED / 2026-12-27</small>
        <CardGrid
          items={installers
            .filter((x) => chip === "All" || x[3].split(" ").includes(chip))
            .map(([name, url, license, chips, desc]) => ({
              href: url,
              title: name,
              meta:
                (name.includes("Downloads") ? "Download" : "Web installer") +
                " / " +
                license,
              description: (
                <>
                  {desc}
                  <small>{chips.split(" ").join(" · ")}</small>
                </>
              ),
            }))}
        />
      </section>
      <SectionHeading>USB-C flashing checklist</SectionHeading>
      {[
        "Use a known data cable directly connected to your computer. Back up existing firmware and settings first.",
        "For manual ESP download mode, hold BOOT, tap RESET and release BOOT. On Pico, hold BOOTSEL while plugging in.",
        "If no port appears, identify the USB bridge. Get a CP2102 driver from Silicon Labs or a CH340 driver from WCH if needed.",
        "Close serial monitors, reconnect and select the newly appearing port. Confirm the board, image and offsets before writing.",
      ].map((s, i) => (
        <div className="controls" key={s}>
          <small>0{i + 1}</small>
          <p>{s}</p>
        </div>
      ))}
      <SectionHeading>What can I build with this board?</SectionHeading>
      {paths.map(([name, desc, links], i) => (
        <article className="entry" key={name}>
          <small>0{i + 1}</small>
          <div>
            <h3>{name}</h3>
            <p>{desc}</p>
          </div>
          <div className="controls">
            {links.split(" ").map((l) => (
              <a key={l} href={"/" + l}>
                {l.split("#")[0].replace("-", " ")}
              </a>
            ))}
          </div>
        </article>
      ))}
    </>
  );
}
