"use client";
import { Icon } from "./Icon";
import { useState, useEffect, useRef, type ComponentProps } from "react";
import { MemberLink } from "./MemberSave";
import { Command, openSearch, searchIntent } from "./Command";

type Item = [
  title: string,
  description: string,
  path: string,
  icon: ComponentProps<typeof Icon>["kind"],
];
type Menu = {
  groups: Record<string, Item[]>;
  feature: [
    image: string,
    title: string,
    copy: string,
    path: string,
    action: string,
  ];
};
const pcb: Item = [
  "PCB viewers and converters",
  "Inspect and convert layouts",
  "pcb-tools",
  "pcb",
];
const studio = (image: string): Menu["feature"] => [
  image,
  "PCB Art Studio",
  "Turn artwork into a circuit board. Preview layers and export Gerbers.",
  "tools/pcb-art-studio",
  "Open studio",
];
const nav: Record<string, Menu> = {
  Board: {
    groups: {
      Explore: [
        ["Newly added", "Latest builds and releases", "new", "download"],
        ["Real demos", "Hardware in action", "demos", "video"],
        ["Hardware studio", "Explore devices in 3D", "showcase", "model"],
        ["Microduck", "Try the walking robot", "microduck", "demo"],
        [
          "Open-Source Wearables",
          "Compare wearable designs",
          "collections/open-wearables",
          "chip",
        ],
      ],
      Catalogs: [
        ["Hardware products", "Compare board specs", "products", "chip"],
        ["Software and firmware", "Find code by board", "software", "docs"],
        ["Hardware platforms", "Boards and build guides", "platforms", "model"],
        ["ESP32 projects", "Connected devices", "esp32-projects", "pcb"],
        ["Board directory", "Parts and schematics", "directory/board", "map"],
      ],
      "Plan and learn": [
        ["Build finder", "Use parts you own", "build-finder", "map"],
        ["Build planner", "Plan a bench test", "build-planner", "docs"],
        ["Hardware lessons", "Robot gaits and expressions", "lessons", "demo"],
        pcb,
        [
          "ESP32 pinout",
          "Check pins before wiring",
          "tools/esp32-pinout",
          "chip",
        ],
      ],
    },
    feature: [
      "stackchan",
      "Hardware studio",
      "Inspect real hardware in 3D and try the Microduck simulator.",
      "showcase",
      "Explore studio",
    ],
  },
  Body: {
    groups: {
      Make: [
        [
          "Additive manufacturing",
          "Printers and slicers",
          "additive-manufacturing",
          "model",
        ],
        ["Body directory", "CAD and enclosures", "directory/body", "map"],
      ],
      Tools: [
        [
          "Heat-set inserts",
          "Size pockets and walls",
          "tools/heat-set-insert-calculator",
          "chip",
        ],
      ],
    },
    feature: [
      "feature-collections",
      "Additive manufacturing",
      "Explore the printers, tools and mechanisms behind a build.",
      "additive-manufacturing",
      "Explore printing",
    ],
  },
  Fab: {
    groups: {
      Fabrication: [
        pcb,
        ["PCB Art Marketplace", "Remix original boards in 3D", "pcb-art/marketplace", "model"],
        ["Fab directory", "Factory APIs and assembly", "directory/fab", "fab"],
        ["Fab MCPs", "Connect parts catalogs", "fab-mcps", "map"],
      ],
      Tools: [
        [
          "Fab estimator",
          "Check track and gap rules",
          "tools/fab-estimator",
          "chip",
        ],
      ],
    },
    feature: studio("feature-projects"),
  },
  Resources: {
    groups: {
      "Watch and discover": [
        ["Demo reels", "Short build videos", "reels", "video"],
        ["Hardware news", "Releases and updates", "news", "docs"],
        ["Daily five", "Today’s AI projects", "trends/daily", "chip"],
        ["Field Notes", "Weekly newsletter", "newsletter", "download"],
        ["Blog", "From the bench", "blog", "demo"],
      ],
      Learn: [
        ["Guides", "Step-by-step help", "guides", "docs"],
        [
          "Vibe manufacturing",
          "From prompt to part",
          "vibe-manufacturing",
          "model",
        ],
        ["Charts", "Printable references", "charts", "map"],
        ["Compare", "Boards and tools", "compare", "license"],
        ["Glossary", "Hardware terms", "glossary", "website"],
      ],
      Build: [
        ["Firmware Hub", "Flash ESP32 via USB", "flash", "chip"],
        ["Build logs", "Track bench tests", "build-logs", "docs"],
        ["Project badges", "For your README", "badges", "demo"],
        ["Author Map", "Meet project owners", "authors", "author"],
      ],
      "Data and research": [
        ["Hardware research", "Papers and datasets", "research", "pcb"],
        ["Catalog data", "Get JSON or CSV", "data", "download"],
        ["About", "Who runs ShipAtoms", "about", "website"],
      ],
    },
    feature: studio("bench"),
  },
};
export function Brand() {
  return (
    <a className="brand" href="/">
      <span className="brand-lockup">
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
        <span className="brand-bits" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </span>
    </a>
  );
}
export default function Navigation() {
  const [open, set] = useState(""),
    [mobile, toggle] = useState(false);
  const el = useRef<HTMLElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const hovered = useRef("");
  function cancel() {
    window.clearTimeout(timer.current);
  }
  function dismiss() {
    cancel();
    hovered.current = "";
    set("");
    toggle(false);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      // A disclosure may already have consumed Escape and unmounted its link.
      if (e.defaultPrevented) return;
      if (e.key === "Escape") {
        dismiss();
        return;
      }
      const target = e.target;
      if (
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
        dismiss();
        openSearch();
      }
    }
    function close(e: Event) {
      if (!el.current?.contains(e.target as Node)) {
        dismiss();
      }
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", close);
    return () => {
      cancel();
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  return (
    <header
      ref={el}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) dismiss();
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          dismiss();
      }}
    >
      <a className="skip-content" href="#main-content">
        Skip to content
      </a>
      <div className="wrap row">
        <Brand />
        <nav
          id="main-navigation"
          aria-label="Main"
          className={mobile ? "expanded" : ""}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            cancel();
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
          {Object.entries(nav).map(
            ([
              k,
              {
                groups,
                feature: [image, title, copy, path, action],
              },
            ]) => (
              <div
                key={k}
                onPointerEnter={(e) => {
                  if (
                    e.pointerType !== "mouse" ||
                    !matchMedia("(min-width:921px) and (hover:hover)").matches
                  )
                    return;
                  cancel();
                  if (open !== k)
                    timer.current = window.setTimeout(() => {
                      hovered.current = k;
                      set(k);
                    }, 100);
                }}
                onPointerLeave={(e) => {
                  if (
                    e.pointerType !== "mouse" ||
                    !matchMedia("(min-width:921px)").matches
                  )
                    return;
                  cancel();
                  if (!e.currentTarget.querySelector(".dropdown:focus-within"))
                    timer.current = window.setTimeout(() => set(""), 200);
                }}
                onBlur={(e) => {
                  if (
                    !e.currentTarget.contains(e.relatedTarget) &&
                    open === k
                  ) {
                    cancel();
                    set("");
                  }
                }}
              >
                <button
                  aria-expanded={open === k}
                  aria-controls={"nav-" + k}
                  onClick={() => {
                    cancel();
                    set(open === k && hovered.current !== k ? "" : k);
                    hovered.current = "";
                  }}
                  onKeyDown={(e) => {
                    if (!["Enter", " ", "ArrowDown"].includes(e.key)) return;
                    e.preventDefault();
                    cancel();
                    hovered.current = "";
                    set(k);
                    const group = e.currentTarget.parentElement;
                    requestAnimationFrame(() =>
                      group?.querySelector("a")?.focus(),
                    );
                  }}
                >
                  {k}
                  <svg
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 16 16"
                    aria-hidden
                  >
                    <path d="m3 6 5 5 5-5" />
                  </svg>
                </button>
                <div id={"nav-" + k} hidden={open !== k}>
                  {open === k && (
                    <div className="dropdown" data-section={k}>
                      {Object.entries(groups).map(([label, items]) => (
                        <div key={label}>
                          <strong>{label}</strong>
                          <ul>
                            {items.map(([name, desc, url, icon]) => (
                              <li key={url}>
                                <a href={"/" + url}>
                                  <Icon kind={icon} />
                                  <span>
                                    {name}
                                    <small>{desc}</small>
                                  </span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      <a className="nav-feature" href={"/" + path}>
                        <img
                          src={"/images/nav/" + image + ".webp"}
                          width="480"
                          height="300"
                          alt={
                            image === "stackchan"
                              ? "StackChan, official hardware reference"
                              : ""
                          }
                          loading="lazy"
                          decoding="async"
                        />
                        <span>
                          {title}
                          <small>{copy}</small>
                        </span>
                        <b>
                          {action}
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            aria-hidden
                          >
                            <path d="M1 8h13m-5-5 5 5-5 5" />
                          </svg>
                        </b>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            ),
          )}
          <a href="/physical-ai">Physical AI</a>
          <a href="/catalog">Catalog</a>
          <a href="/tools">Tools</a>
        </nav>
        <div className="row gap-3">
          <MemberLink />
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
            aria-controls="main-navigation"
            onClick={(event) => {
              if (mobile) return dismiss();
              toggle(true);
              if (!event.detail)
                requestAnimationFrame(() =>
                  el.current
                    ?.querySelector<HTMLButtonElement>("nav button")
                    ?.focus(),
                );
            }}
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
