import { BoardMemory } from "@/components/BoardMemory";
import { ReadingLayout } from "@/components/ReadingKit";
import { GuideLinks } from "@/components/Programmatic";
import { guides } from "@/lib/programmatic";
import hub from "@/data/flash-hub.json";
import { flashBoards, type Board } from "@/lib/flash-boards";
import { methods, appPath, projects, vendors } from "@/lib/flash";
import { base, index } from "@/lib";
import { PageHero, SectionNav, Breadcrumb } from "@/components/PageKit";
import { CardGrid, SectionHeading, Panel } from "@/components/LibraryKit";
import { ActionLink, HardwareThumb } from "@/components/ShellKit";
import { Schema } from "@/components/Schema";
import { Purchase } from "@/components/Purchase";
import Flash, { CustomFlash, Submit } from "./Flash";
import "./flash.css";

import { BuildReference, faqSchema } from "@/components/BuildReference";

const questions = [
  [
    "How do I flash an ESP32 online?",
    "Connect the board with a USB data cable. In desktop Chrome or Edge, choose a direct install for the exact board, select its serial port and follow the prompts. Back up settings first, since writing firmware can erase them.",
  ],
  [
    "Can an ESP32 be flashed wirelessly?",
    "Yes, if the running firmware already supports over-the-air (OTA) updates and the flash layout has room for the new app. A blank board needs an initial installation, usually over USB.",
  ],
  [
    "How do I flash an ESP32 over Wi-Fi?",
    "Use the update procedure for the firmware already on the board. If it offers a web updater, open the device address and supply the matching OTA image. A merged USB image can include a bootloader and partition table, so do not use it as an app update.",
  ],
] as const;

function FirmwareComparison() {
  const rows = [
    "desk",
    "quota",
    "watch",
    "uiflow",
    "proxy",
    "stack",
    "radio",
  ].map((key) => {
    const project = projects[key];
    const entries = hub.entries.filter((e) => e.project === key);
    const boards = flashBoards.filter((b) =>
      entries.some((e) => e.board === b.slug),
    );
    return [
      project.name,
      boards.map((b) => b.name).join(", "),
      [...new Set(entries.map((e) => methods[e.mode]))].join(", "),
      project.license,
      appPath(project),
    ];
  });
  return (
    <BuildReference
      title="Compare ESP32 firmware"
      headers={[
        "Firmware and guide",
        "Supported boards in this hub",
        "Install method",
        "License",
      ]}
      rows={rows}
      items={questions}
    >
      <p>
        Check Espressif’s{" "}
        <a href="https://github.com/espressif/esptool-js">
          browser flashing instructions
        </a>{" "}
        and{" "}
        <a href="https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/ota.html">
          OTA partition guide
        </a>{" "}
        before switching update methods.
      </p>
    </BuildReference>
  );
}

export function Directory({ board }: { board?: Board }) {
  const path = board ? "/flash/" + board.slug : "/flash";
  const info = index.get(path)!;
  const entries = hub.entries.filter((e) => !board || e.board === board.slug);
  const count = entries.filter((e) => e.mode === "direct").length;
  const related: Record<string, string> = {
    xiao: "78--xiaozhi-esp32",
    mesh: "meshtastic--firmware",
    wled: "wled--wled",
    tas: "arendst--tasmota",
    stack: "stack-chan--stack-chan",
    proxy: "esphome--esphome",
    cp: "adafruit--circuitpython",
    lily: "xinyuan-lilygo--t-display-s3",
  };
  const reading = [...new Set(entries.map((e) => e.project))]
    .filter((k) => related[k])
    .map((k) => ({
      href: "/projects/" + related[k],
      title: projects[k].name,
      art: "featured-software",
    }));
  if (board?.product)
    reading.unshift({
      href: "/products/" + board.product,
      title: board.name + " specs",
      art: "devices",
    });
  const resources = (
    <>
      {(!board || board.slug === "waveshare-amoled18") && (
        <a href="/flash/collections/app-pixels">App Pixels collection</a>
      )}
      <a href="/chips">Projects by chip</a>
      {board ? (
        guides.some((g) => g.slug === board.slug) && (
          <a href={"/how-to-flash/" + board.slug}>How to flash {board.name}</a>
        )
      ) : (
        <a href="#board-guides">Per-board guides</a>
      )}
      <a href="#guide">Flashing guide</a>
      {!board && <a href="#boards">All boards</a>}
      <a href={board ? "/flash#submit" : "#submit"}>Submit firmware</a>
      <a href="/build-packs">Build packs</a>
    </>
  );
  const siblings = (
    <SectionNav label="Firmware resources">
      {board ? (
        <a href={"/flash?vendor=" + board.vendor}>
          All {vendors[board.vendor]}
        </a>
      ) : (
        <a href="#featured-boards">Featured boards</a>
      )}
      {resources}
    </SectionNav>
  );
  return (
    <div className="wrap flash-hub" data-directory={!board || undefined}>
      <Schema
        path={path}
        objects={[
          {
            "@type": "CollectionPage",
            name: info.name,
            ...(!board && { dateModified: hub.verified }),
            url: base + path,
            description: info.summary,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: (board
                ? [...new Set(entries.map((e) => e.project))].map((key) => ({
                    name: projects[key].name,
                    url: base + appPath(projects[key]),
                  }))
                : flashBoards.map((b) => ({
                    name: b.name,
                    url: base + "/flash/" + b.slug,
                  }))
              ).map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                ...item,
              })),
            },
          },
          ...(!board ? [faqSchema(questions)] : []),
        ]}
      />
      <div className="illustrated">
        <Breadcrumb parent={board ? ["/flash", "Firmware Hub"] : undefined}>
          {info.name}
        </Breadcrumb>
        <PageHero
          detail={!!board}
          image={board?.image}
          caption={
            board && (
              <a href={board.source}>Hardware reference · Image source</a>
            )
          }
          art="featured-software"
          summary={board ? board.note : info.summary}
          details={
            <div className={board ? "lead-actions" : "flash-actions"}>
              <ActionLink primary href="#installers">
                Browse firmware
              </ActionLink>
              <CustomFlash />
              <small>
                {board ? board.chip : flashBoards.length + " boards"} ·{" "}
                {count
                  ? count +
                    (count === 1 ? " direct install" : " direct installs")
                  : "Upstream links only"}
              </small>
            </div>
          }
        >
          {board ? info.name : "ESP32 Web Flasher and Firmware Hub"}
        </PageHero>
        {!board && <BoardMemory />}
        {!board && siblings}
      </div>
      <ReadingLayout
        items={
          board
            ? [
                ["hardware", "Hardware"],
                ["installers", "Firmware"],
                ["guide", "Flashing guide"],
              ]
            : []
        }
      >
        {board && (
          <div id="hardware">
            <div>
              <SectionHeading>
                {board.brand} / {board.chip}
              </SectionHeading>
              <p>
                Check the model on your PCB. USB detection confirms the chip,
                but boards with the same chip can use different pins.
              </p>
              {board.slug === "waveshare-amoled18" && (
                <ActionLink href="/flash/collections/app-pixels">Explore App Pixels</ActionLink>
              )}
              {board.vendor === "m5stack" && (
                <ActionLink href="https://docs.m5stack.com/en/download">
                  M5Burner at M5Stack
                </ActionLink>
              )}
              {board.vendor === "waveshare" && (
                <ActionLink
                  href={"https://hub.waveshare.com/devices/" + board.name}
                >
                  Factory firmware at WaveHub
                </ActionLink>
              )}
            </div>
          </div>
        )}
        {!board && (
          <div id="featured-boards">
            <SectionNav label="Featured boards and resources">
              {[
                "m5stack-cardputer",
                "waveshare-amoled18",
                "waveshare-amoled-175",
                "xiao-esp32s3",
                "t-deck",
                "m5stack-tab5",
                "waveshare-lcd-7",
              ].map((slug) => {
                const b = flashBoards.find((item) => item.slug === slug)!;
                return (
                  <a key={slug} href={"/flash/" + slug}>
                    <HardwareThumb src={b.image} wide />
                    {b.name
                      .replace("ESP32-S3-Touch-", "")
                      .replace(" IoT Development Kit", "")}
                  </a>
                );
              })}
              <span className="phone-resources">{resources}</span>
            </SectionNav>
          </div>
        )}
        <Flash boards={board ? [board] : flashBoards} />
        {board && (
          <details className="supplement">
            <summary>Firmware guides for {board.name}</summary>
            <ul className="compact-links">
              {[...new Set(entries.map((e) => e.project))].map((id) => (
                <li key={id}>
                  <a href={appPath(projects[id])}>{projects[id].name}</a>
                </li>
              ))}
            </ul>
          </details>
        )}
        <section id="guide">
          <SectionHeading>Flashing guide</SectionHeading>
          <div className="flash-guide">
            <Panel title="01 / Back up">
              <p>
                Save settings and a recovery image first. Read the revision on
                the PCB. Only use unprotected development boards without secure
                boot or flash encryption.
              </p>
            </Panel>
            <Panel title="02 / Connect">
              <p>
                Use a USB-C data cable or the board’s data connector.
                Charge-only cables cannot carry serial traffic. Close other
                serial monitors.
              </p>
            </Panel>
            <Panel title="03 / Pair">
              <p>
                In desktop Chrome, Edge or Brave, choose Connect board and allow
                the new serial port. If it stalls, hold BOOT, tap RESET, release
                BOOT and retry at 115200.
              </p>
            </Panel>
            <Panel title="04 / Write">
              <p>
                Check chip, capacity and offsets. Confirm the write and keep USB
                connected through verification. A full image can replace
                settings. Press RESET to boot.
              </p>
            </Panel>
          </div>
        </section>
        {!board && (
          <section id="boards">
            <SectionHeading>Choose a board</SectionHeading>
            <CardGrid
              compact
              items={flashBoards.map((b) => ({
                href: "/flash/" + b.slug,
                title: b.name,
                meta: vendors[b.vendor] + " / " + b.chip,
                image: b.image,
              }))}
            />
          </section>
        )}
        {!board && <FirmwareComparison />}
        {!board && <Submit />}
        {!!reading.length && (
          <section>
            <SectionHeading>Explore the hardware and code</SectionHeading>
            <CardGrid compact items={reading} />
          </section>
        )}
        {!board && (
          <section>
            <SectionHeading>More installation tools</SectionHeading>
            <CardGrid
              compact
              items={[
                { title: "ESPHome Web", href: "https://web.esphome.io/" },
                {
                  title: "Espressif ESPTool JS",
                  href: "https://espressif.github.io/esptool-js/",
                },
                {
                  title: "MicroPython downloads",
                  href: "https://micropython.org/download/",
                },
                {
                  title: "CircuitPython downloads",
                  href: "https://circuitpython.org/downloads",
                },
                {
                  title: "STM32 browser IDE",
                  href: "/software/cpq--stm32",
                  description:
                    "Edit, build, flash and debug STM32 firmware in desktop Chrome, with an ST-LINK or J-Link probe.",
                },
              ]}
            />
          </section>
        )}
        {!board && <GuideLinks />}
        {board && siblings}
      </ReadingLayout>
      {board && (
        <aside
          className="board-reference"
          aria-label={board.name + " sourcing"}
        >
          <Purchase
            flashHub
            boards={[{ ...board, slug: board.product ?? board.slug }]}
          />
        </aside>
      )}
    </div>
  );
}
