"use client";
import { HardwareThumb } from "@/components/ShellKit";
import { collectionMedia } from "@/lib/collectionMedia";
import { useState, useEffect, useRef } from "react";
import { Command, openSearch, searchIntent } from "./Command";
const examples: Record<string, string> = {
  microduck: collectionMedia.microduck,
  "collections/open-wearables": collectionMedia["open-wearables"],
  flash: "/products/m5stack-cardputer.webp",
  products: "/products/m5stack-cardputer-adv.webp",
  platforms: "/platform-photos/uno.webp",
  showcase: "/products/m5stack-stackchan.webp",
  "esp32-projects": "/products/espressif-esp32-s3-devkitc-1-n8r8.webp",
  "tools/esp32-pinout": "/products/espressif-esp32-devkitc-v4-wroom-32e.webp",
};
const nav: Record<string, string[][]> = {
  Board: [
    ["Newly added", "Recent hardware, firmware, software and builds", "new"],
    [
      "PCB viewers and converters",
      "Open a schematic or translate a layout",
      "pcb-tools",
    ],
    [
      "Open-Source Wearables",
      "Compare designs and build a first prototype",
      "collections/open-wearables",
    ],
    ["Hardware lessons", "Program robot motion and expressions", "lessons"],
    ["Real demos", "Watch builders test their hardware", "demos"],
    ["Hardware studio", "Inspect hardware and try Microduck in 3D", "showcase"],
    ["Microduck", "Try the 3D robot and explore biped builds", "microduck"],
    [
      "Hardware products",
      "Search specifications and compare boards",
      "products",
    ],
    ["Software and firmware", "Find repositories by board", "software"],
    ["Hardware platforms", "Compare boards and project guides", "platforms"],
    ["Build finder", "Find projects for hardware you own", "build-finder"],
    ["Build planner", "Plan a bench test", "build-planner"],
    [
      "ESP32 projects",
      "Boards, firmware and connected devices",
      "esp32-projects",
    ],
    ["Board directory", "Schematics, components and layout", "directory/board"],
    ["ESP32 pinout", "Check your header before wiring", "tools/esp32-pinout"],
  ],
  Body: [
    [
      "Additive manufacturing",
      "Printers, slicers and printed mechanisms",
      "additive-manufacturing",
    ],
    ["Body directory", "Parametric CAD and enclosures", "directory/body"],
    [
      "Heat-set inserts",
      "Calculate a pocket and wall thickness",
      "tools/heat-set-insert-calculator",
    ],
  ],
  Fab: [
    [
      "PCB viewers and converters",
      "Review Gerbers, drills and assembly files",
      "pcb-tools",
    ],
    ["Fab MCPs", "Connect design tools to parts catalogs", "fab-mcps"],
    ["Fab directory", "Factory APIs and assembly", "directory/fab"],
    ["Fab estimator", "Compare track and gap rules", "tools/fab-estimator"],
  ],
  Resources: [
    ["Demo reels", "Swipe real hardware builds from X", "reels"],
    ["Hardware news", "New releases, repositories and fabrication", "news"],
    ["Firmware Hub", "Browse ESP32 builds and flash over USB", "flash"],
    [
      "Daily five",
      "Five AI hardware projects to explore today",
      "trends/daily",
    ],
    ["Build logs", "Repeat timed tests and trace failures", "build-logs"],
    ["Field Notes", "Weekly hardware projects and bench tests", "newsletter"],
    [
      "Hardware research",
      "Papers, benchmarks, datasets and models for PCB design, analog circuits and editable CAD.",
      "research",
    ],
    [
      "Project badges",
      "Copy a Featured on ShipAtoms badge for a project README or website.",
      "badges",
    ],
    [
      "Catalog data",
      "Download verified hardware records in JSON or CSV with license evidence and checksums.",
      "data",
    ],
    ["Blog", "Field notes from the hardware bench", "blog"],
    [
      "Vibe manufacturing",
      "From a prompt to a physical part",
      "vibe-manufacturing",
    ],
    ["Charts", "Printable engineering references", "charts"],
    ["Compare", "Board and tool tradeoffs", "compare"],
    ["Guides", "Walk through a build decision", "guides"],
    ["Glossary", "Look up a term", "glossary"],
    ["Author Map", "Project owners and shared hardware", "authors"],
    ["About", "Who makes ShipAtoms", "about"],
  ],
};
export function Brand() {
  return (
    <a className="brand" href="/">
      <img
        className="inkbrand"
        src="/brand/shipatoms-ink.svg?v=b1"
        width="175"
        height="38"
        alt="ShipAtoms"
      />
      <img
        className="darkbrand"
        src="/brand/shipatoms-lockup.svg?v=b1"
        width="175"
        height="38"
        alt="ShipAtoms"
      />
    </a>
  );
}
export default function Navigation() {
  const [open, set] = useState(""),
    [mobile, toggle] = useState(false);
  const el = useRef<HTMLElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        set("");
        toggle(false);
      }
      const target = e.target;
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        document.querySelector("dialog[open]") ||
        (target instanceof HTMLElement &&
          (target.isContentEditable || target.matches("input,textarea,select")))
      )
        return;
      if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
        (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey)
      ) {
        e.preventDefault();
        set("");
        toggle(false);
        openSearch();
      }
    }
    function close(e: Event) {
      if (!el.current?.contains(e.target as Node)) {
        set("");
        toggle(false);
      }
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  return (
    <header ref={el}>
      <a className="skip-content" href="#main-content">
        Skip to content
      </a>
      <div className="wrap row">
        <Brand />
        <nav
          aria-label="Main"
          className={mobile ? "expanded" : ""}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            const trigger =
              event.currentTarget.querySelector<HTMLButtonElement>(
                'button[aria-expanded="true"]',
              );
            set("");
            if (trigger) trigger.focus();
            else if (mobile) {
              toggle(false);
              el.current?.querySelector<HTMLButtonElement>(".burger")?.focus();
            }
          }}
        >
          {Object.keys(nav).map((k) => (
            <div key={k}>
              <button
                aria-expanded={open === k}
                onClick={() => set(open === k ? "" : k)}
              >
                {k}
                <svg
                  width="13"
                  height="13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  viewBox="0 0 16 16"
                >
                  <path d="m3 6 5 5 5-5" />
                </svg>
              </button>
              {open === k && (
                <div className="dropdown">
                  {nav[k].map(([title, desc, url]) => (
                    <a href={"/" + url} key={url}>
                      <HardwareThumb src={examples[url]} />
                      {title}
                      <p>{desc}</p>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          <a href="/physical-ai">Physical AI</a>
          <a href="/catalog">Catalog</a>
          <a href="/tools">Tools</a>
        </nav>
        <div className="row gap-3">
          <a
            className="search"
            {...searchIntent}
            onClick={(e) => {
              e.preventDefault();
              toggle(false);
              set("");
              openSearch();
            }}
            href="/directory#search"
            aria-label="Search ⌘ K"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.8"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <span>Search</span>
            <kbd aria-hidden="true">⌘ K</kbd>
          </a>
          <button
            className="theme"
            aria-label="Toggle light and dark theme"
            onClick={() => {
              const html = document.documentElement;
              const theme = html.dataset.theme === "light" ? "dark" : "light";
              html.dataset.theme = theme;
              document
                .querySelector('meta[name="theme-color"]')
                ?.setAttribute(
                  "content",
                  theme === "light" ? "#f8faf8" : "#000000",
                );
              document
                .querySelector('meta[name="color-scheme"]')
                ?.setAttribute("content", theme);
              try {
                localStorage.setItem("shipatoms-theme-v2", theme);
              } catch {
                /* Storage can be disabled. Keep the theme for this page. */
              }
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              aria-hidden
            >
              <g className="darkbrand">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
              </g>
              <path
                className="inkbrand"
                d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"
              />
            </svg>
            <span>
              <span className="darkbrand">Light</span>
              <span className="inkbrand">Dark</span> mode
            </span>
          </button>
          <button
            className="burger"
            aria-label="Menu"
            aria-expanded={mobile}
            onClick={() => toggle(!mobile)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden
            >
              <path
                d={mobile ? "M4 4l14 14M4 18L18 4" : "M2 5h18M2 11h18M2 17h18"}
              />
            </svg>
          </button>
        </div>
      </div>
      <Command />
    </header>
  );
}
