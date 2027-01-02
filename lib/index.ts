import { iterxPages } from "./iterx";
import { archives } from "./picks";
import { months, monthLabel } from "./news";
import { pageDates } from "./pageDates";
import { candidates } from "./searchFacts";
import { programPages } from "./programmatic";
import { byPath } from "./sharing";
import { searchTitle, searchDescription } from "./seo";
import { discoveryPages } from "./discoveries";
import { pcbPages } from "./pcb";
import shareImages from "@/data/share-images.json";
import xDemosRaw from "@/data/x-demos.json";
import { readableDay } from "./daily";
import { logPages } from "./build-logs";
import {issues,issuePath} from "./newsletter/issues";
import editions from "@/data/daily/editions.json";
import topWeeks from "@/data/top/weeks.json";
import trendData from "@/data/trends.json";
import flashHub from "@/data/flash-hub.json";
import { hardwarePages, softwarePages } from "./bench";
import { platforms } from "./platforms";
import research from "@/data/research.json";
import { profiles } from "./profiles";
import { authors } from "./source";
import meta from "./blog/meta.json";
import { resources } from "./resources";
import { all, iterxCards, group, projects, sitesList, tools } from "./catalog";
import catalog from "@/data/catalog.json";
export const base = "https://shipatoms.com";
export const sections: Record<string, [string, string]> = {
  chips: ["Projects by chip", "Find a repository by processor, then check the board and firmware target."],
  "how-to-flash": ["Per-board flashing guides", "Match the board revision, review firmware sources and verify a USB install."],
  "build-logs": ["Build logs", "Each week we try a popular project, time the steps and record what broke. Use the test type to see how far we got before you start."],
  authors: [
    "Author Map",
    "Explore GitHub owners, their hardware projects and the components and tools they share.",
  ],
  directory: [
    "Hardware directory",
    "Search hardware repositories and manufacturing tools by chip, license or build files.",
  ],
  "esp32-projects": [
    "ESP32 projects",
    "Explore " +
      group("ESP32").length +
      " ESP32 repositories by chip, license and project type. Look for Wi-Fi builds, Home Assistant displays or robotics with downloadable board files.",
  ],
  "additive-manufacturing": [
    "Additive manufacturing",
    "Find printer firmware, slicers and printable mechanisms across " +
      group("Additive").length +
      " repositories.",
  ],
  "fab-mcps": [
    "Fab MCPs",
    "Explore Model Context Protocol servers for design files, parts lookup and fabrication workflows. Check permissions before connecting an account.",
  ],
  "vibe-manufacturing": [
    "Vibe manufacturing",
    "Vibe manufacturing turns a plain-language change into reviewable design files. Check the board and enclosure together before sending either to a factory.",
  ],
  tools: [
    "Hardware tools",
    "Size an insert, map a dev kit or check copper spacing before you send files to a fab.",
  ],
  charts: [
    "Reference charts",
    "Printable tables for board layouts and printed parts. Each chart includes the source and calculation.",
  ],
  guides: [
    "Build guides",
    "Follow a circuit from the first constraint to a package a factory can read.",
  ],
  compare: [
    "Hardware comparisons",
    "Compare the files, constraints and tradeoffs that matter for your build.",
  ],
  glossary: [
    "Hardware glossary",
    "Plain-English answers for the terms you’ll see in a board review or factory upload.",
  ],
  about: [
    "About ShipAtoms",
    "Sameer Sontakey builds and publishes ShipAtoms, a field guide to taking hardware from bits to atoms.",
  ],
  "sitemap-html": [
    "Site map",
    "Browse the reference library and every indexed repository.",
  ],
};
export const categories = catalog.categories;
export const updated = catalog.updated;
export const topics = ["board", "body", "fab"];
const rowUnits: Record<string,string> = {
  "Thread": "Thread sizes", "Dev kit": "Dev kits", "Service": "Fab services",
  "Process": "Processes", "Width · mil": "Trace widths",
};
export const resourceCards = resources.map((r) => ({
  href: "/" + r.section + "/" + r.slug,
  name: r.title,
  tag: r.section,
  previewLabel: ["tools","charts"].includes(r.section)
    ? r.rows.length+" "+(rowUnits[r.headers[0]] || "entries")
    : r.section==="guides" ? r.sources.length+" sources" : undefined,
  summary: r.answer,
  img:
    r.slug === "esp32-s3-vs-esp32-c3"
      ? "/board-1.webp"
      : r.pair
        ? "/snapshots/" + r.pair[0] + ".webp"
        : "/" + r.art + ".webp",
  facets: ["Hardware tools", r.section],
}));
export const directory = [
  ...iterxCards,
  ...all,
  ...sitesList,
  ...resourceCards.filter((r) => r.tag === "tools"),
];
export function scoped(slug: string) {
  const byGroup =
    slug === "board"
      ? ["ESP32", "PCB design", "Firmware & robotics"]
      : slug === "body"
        ? ["Additive", "Mechanical CAD"]
        : ["Parts & fabrication", "MCP"];
  return [
    ...sitesList.filter((x) => x.tag.toLowerCase() === slug),
    ...iterxCards.filter(x =>
      (slug === "fab" && (x.facets?.includes("CNC") || x.facets?.includes("MCP"))) ||
      (slug === "board" && x.facets?.includes("ESP32")),
    ),
    ...all.filter((x) => byGroup.some((g) => x.facets?.includes(g))),
  ];
}
const reading: Record<string, string[]> = {
  "/glossary/gerbers": ["order", "fixture"],
  "/compare/kicad-vs-altium-monkey": ["ai", "agent"],
  "/compare/jlcpcb-vs-pcbway": ["order"],
  "/charts/pcb-trace-width-current-chart": ["fixture"],
  "/directory": ["idea", "first"],
  "/esp32-projects": ["first", "home"],
  "/additive-manufacturing": ["print", "shell", "cad"],
  "/tools": ["first", "shell", "order"],
  "/guides": ["fixture", "agent"],
  "/charts": ["shell", "print"],
  "/compare": ["ai", "cad"],
  "/glossary": ["idea"],
  "/vibe-manufacturing": ["idea", "ai"],
  "/fab-mcps": ["agent", "order"],
  "/guides/prompt-to-pcb": ["fixture"],
  "/guides/fab-mcps-and-apis": ["agent"],
  "/charts/heat-set-insert-dimensions": ["shell"],
};
export function furtherReading(path: string) {
  return meta
    .filter((p) => p.cta === path || reading[path]?.includes(p.id))
    .map((p) => "/blog/" + p.slug);
}
export const pageSize = 60;

import {physicalPages} from "./physical-ai"
import leadersData from "@/data/leaders.json";
import {catalogPages} from "./unified"
const contentPages = [
  ...programPages,
 ...catalogPages,
 ...physicalPages,
 ...discoveryPages,
 ...logPages,
  {
    name: "Worth building this month",
    href: "/picks",
    summary: "Seven projects hand-picked by ShipAtoms for January 2027. Explore hardware projects to build this month and what each teaches, from programming a desktop robot to designing circuits and training a robot arm, independently of the scored Weekly Top 10.",
    section: "hacker-tools",
  },
  ...archives.map(({ month }) => ({
    name: "Worth building archive · " + monthLabel(month),
    href: "/picks/" + month,
    summary: monthLabel(month) + " archive. Revisit the hardware projects hand-picked by ShipAtoms and read the original lesson for each build.",
    section: "hacker-tools",
  })),
  ...["",...months].map(month=>({
    name:month?"Hardware news · "+monthLabel(month):"AI hardware news",
    href:month?"/news/"+month:"/news",
    summary:month?"Browse "+monthLabel(month)+" hardware releases, open-source projects and fabrication news by day, with original sources and bench experiments.":"Follow AI hardware releases, open-source builds and fabrication news. Read the original sources and try experiments from the Daily five.",
    section:"hacker-tools",
  })),
  ...["", ...topWeeks].map((week) => ({
    name: week ? "Top 10 · " + readableDay(week) : "Weekly Top 10",
    href: week ? "/top/" + week : "/top",
    summary: week
      ? "Study the ten hardware projects ranked for the week of " + readableDay(week) + ". Explore the original scores, build ideas and source repositories."
      : "Explore ten hardware projects through the skills they teach. See how releases, community mentions and GitHub activity shape the ranking.",
    section: "hacker-tools",
  })),
  {
    name: "Daily five",
    href: "/trends/daily",
    summary: "Five AI hardware projects to study each day. Browse past picks, try a bench experiment and inspect the evidence behind each selection.",
    section: "hacker-tools",
  },
  ...editions.map(({ date, items }) => ({
    name: "Daily five · " + readableDay(date),
    href: "/trends/daily/" + date,
    summary: "AI hardware to explore today: " + items.map(i => i.name).join(", ") + ".",
    section: "daily",
  })),
  {
    name: "AI hardware trends",
    href: "/trends",
    summary:
      "Compare " +
      new Date(trendData.snapshot).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }) +
      " AI hardware, from ESP32 voice agents to shipped edge accelerators and open robot arms.",
    section: "hacker-tools",
  },
  {
    name: "Hardware category leaders",
    href: "/leaders",
    section: "hacker-tools",
    summary: "Daily ranked leaders in every hardware category, from AI PCB design and text-to-CAD to boards and open wearables, scored from GitHub stars, growth, releases and demo engagement.",
  },
  ...leadersData.categories.map((c) => ({
    name: c.name + " leaders",
    href: "/leaders/" + c.slug,
    section: "hacker-tools",
    summary: "Daily ranked leaders in " + c.name.toLowerCase() + ": " + c.about,
  })),
  {
    name: "ShipAtoms MCP",
    href: "/mcp",
    summary:
      "Connect your coding agent to verified board specs, pinouts and firmware. Generate an AGENTS.md file for any of 124 products.",
    section: "hacker-tools",
  },
  {
    name: "Pinouts & wiring",
    href: "/pinouts",
    summary:
      "Inspect six board layouts, check boot straps and find wiring examples for displays, microphones and more.",
    section: "hacker-tools",
  },
  {
    name: "Firmware Hub",
    href: "/flash",
    summary:
      "Flash ESP32 firmware over USB in Chrome or Edge. Choose your Waveshare, M5Stack or other board below, or load your own .bin file.",
    section: "hacker-tools",
  },
  {
    name: "Interactive hardware lessons", href: "/lessons", section: "lessons",
    summary: "Move a robot joint or draw a face for an LCD. Each lesson pairs a verified 3D model with a small project you can save.",
  },
  {
    name: "Microduck motion lab", href: "/lessons/microduck", section: "lessons",
    summary: "Trace the path from hip to ankle, change one servo angle and build a walking sequence.",
  },
  {
    name: "StackChan expression lab", href: "/lessons/stackchan", section: "lessons",
    summary: "Give StackChan a sideways glance, compare the LCD with the 3D display and export your face as an Arduino sketch.",
  },
  {
    name: "Real hardware demos", href: "/demos", section: "directory",
    summary: "Watch builders test robots, wearables and ESP32 projects on X. Explore their designs and learn how each build works.",
  },
  {
    name: "Hardware demo reels",
    href: "/reels",
    section: "reels",
    summary: "Swipe through real hardware demo videos from builders on X. Watch ESP32, robotics and wearable builds in action, then open how to build each one.",
  },
  ...xDemosRaw
    .filter((d) => !("unavailable" in d && d.unavailable) && (("videoUrl" in d && d.videoUrl) || ("photos" in d && d.photos?.length)) && d.poster)
    .slice()
    .sort((a, b) => {
      const score = (d: (typeof xDemosRaw)[number]) => {
        const reposts = "reposts" in d && typeof d.reposts === "number" ? d.reposts : 0;
        const bookmarks = "bookmarks" in d && typeof d.bookmarks === "number" ? d.bookmarks : 0;
        const pop = Math.max(0, d.likes || 0) + 2 * reposts + 1.5 * bookmarks + 0.01 * Math.max(0, d.views || 0);
        const ageDays = Math.max(0, (Date.now() - Date.parse(d.postedAt)) / 86_400_000);
        const featuredBonus = d.featured ? 0.15 : 0;
        return (Math.log10(1 + pop) + 0.5 + featuredBonus) / Math.pow(ageDays + 2, 0.65);
      };
      return score(b) - score(a) || b.postedAt.localeCompare(a.postedAt) || b.postId.localeCompare(a.postId);
    })
    .slice(0, 12)
    .map((d) => {
      const cleanTitle = d.title.replace(/\s+/g, " ").trim();
      const shortName =
        cleanTitle.length <= 42
          ? cleanTitle
          : cleanTitle.slice(0, 42).replace(/\s+\S*$/, "").replace(/[.,;:\-\s]+$/, "");
      const cleanSummary = d.summary.replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
      let desc = d.mediaType === "photo"
        ? cleanSummary + ". View photos shared by @" + d.creatorHandle + " on ShipAtoms and learn the design techniques."
        : cleanSummary + ". Watch @" + d.creatorHandle + " demo this build on ShipAtoms Reels and see how to build it.";
      if (desc.length > 155) {
        desc = desc.slice(0, 154).replace(/\s+\S*$/, "").replace(/[.,;:\-\s]+$/, "") + ".";
      } else if (desc.length < 112) {
        desc = (desc + " Swipe more ESP32, robotics and open hardware demos.").slice(0, 154).replace(/\s+\S*$/, "") + ".";
      }
      return {
        name: shortName.length >= 8 ? shortName : cleanTitle.slice(0, 42),
        href: "/reels/" + d.postId,
        section: "reels",
        summary: desc,
      };
    }),
  {
    name: "Hardware studio",
    href: "/showcase",
    summary: "Inspect ten hardware photos and rotate Pollen Robotics’ Microduck in 3D.",
    section: "products",
  },
  {
    name: "Hardware products",
    href: "/products",
    summary:
      "Compare hackable hardware for vibe coding, from ESP32-S3 and ESP32-C3 to Waveshare panels, ESP32-CAM, ESP32 CYD and Raspberry Pi Pico.",
    section: "products",
  },
  ...hardwarePages,
  {
    href: "/flash/collections/app-pixels",
    name: "App Pixels for Waveshare AMOLED 1.8",
    summary: "Explore 24 open-source apps for the Waveshare ESP32-S3-Touch-AMOLED-1.8. Compare controls, configure a microSD card and install over USB.",
    section: "flash",
  },
  ...Object.values(flashHub.projects).map(p => ({
    name: p.name + " firmware guide",
    href: "/flash/apps/" + p.slug,
    summary: p.summary,
    section: "flash",
  })),
  ...flashHub.boards.map(b => ({
    name: b.name + " firmware",
    href: "/flash/" + b.slug,
    summary: "Find firmware and installation instructions for the " + b.brand + " " + b.name + ". " + b.note,
    section: "flash",
  })),
  {
    name: "Software and firmware",
    href: "/software",
    summary:
      "Find firmware, SDKs, ESPHome, tools and libraries by hardware, language and license.",
    section: "software",
  },
  ...softwarePages,
  {
    name: "Hardware platforms",
    href: "/platforms",
    summary:
      "Compare Waveshare, Raspberry Pi, Seeed Studio, Adafruit, Arduino, M5Stack and LILYGO boards with official documentation and project guides.",
    section: "platforms",
  },
  ...platforms.map((p) => ({
    name: p.slug === "waveshare" ? "Waveshare ESP32 firmware and board guide" : p.name + " boards and projects",
    href: "/platforms/" + p.slug,
    summary: p.summary,
    section: "platforms",
  })),
  {
    name: "Project build packs",
    href: "/build-packs",
    summary: "Find a project, inspect its wiring notes and copy a prompt for Cursor or Claude. Device filters use catalog links. Checked packs cite upstream documentation. Partial packs need further verification.",
    section: "static",
  },
  {
    name: "What can I build with what I own?",
    href: "/build-finder",
    summary: "Pick the boards and sensors on your bench. Find a first experiment, check the wiring and see what you can try with one more part.",
    section: "static",
  },
  {
    name:"Idea-to-Hardware Blueprint",href:"/blueprint",section:"static",summary:"Describe a build or choose a starting point. Get board specs, firmware and a bench checklist you can share."
  },
  {name:"AI schematic generators compared",href:"/compare/ai-schematic-generators",section:"static",summary:"Compare nine ways to design and check a circuit, from code-first EDA to local KiCad agents."},
  ...pcbPages,
  {name:"Electronic Parts 3D",href:"/software/electronic-parts-3d",section:"software",summary:"Find a free 3D model of your board or connector, line it up inside a case and check that the cable fits before you print."},
  {name:"SolidCraft",href:"/software/solidcraft",section:"software",summary:"Design a parametric enclosure, adjust its dimensions and export it for CAD or 3D printing."},
  ...iterxPages,
  {name:"PCBX",href:"/software/pcbx",section:"software",summary:"View and convert current and legacy PCB layouts and schematics in your browser."},
  {name:"EspHub",href:"/software/esphub",section:"software",summary:"An MCP server for ESP32 builds, wireless firmware updates and rollback."},
  {
    name: "Image to PCB Art & Business Card Generator",
    href: "/tools/pcb-art",
    summary: "Convert any PNG, JPG or SVG into a 5-tone circuit board design or custom PCB business card and export fab-ready RS-274X Gerbers locally in your browser.",
    section: "static",
  },
  {
    name: "PCB business cards: design, QR codes, NFC and ordering guide",
    href: "/guides/pcb-art/business-cards",
    summary: "Design and order 85 x 55 mm PCB business cards with ENIG gold QR codes, custom outlines and optional NFC.",
    section: "static",
  },
  {
    name: "PCB wall art, coasters and jewelry: sizing, frames and ENIG gold",
    href: "/guides/pcb-art/wall-art",
    summary: "Turn illustrations into framed PCB wall art, 90 mm hex coasters or lead-free ENIG earrings.",
    section: "static",
  },
  {
    name: "Electronic conference badges and badge life: PCB art that runs code",
    href: "/guides/pcb-art/badges",
    summary: "How DEF CON, leHack and SAO conference badges combine hand-drawn PCB art, rear LEDs and microcontrollers.",
    section: "static",
  },
  {
    name: "Backlit PCB art lamps: designing translucent FR-4 light panels",
    href: "/guides/pcb-art/backlit-lamps",
    summary: "Design backlit PCB art lamps where rear LEDs shine through exposed 0.8 mm FR-4 fiberglass windows.",
    section: "static",
  },
  {
    name: "How to make PCB art in KiCad: polygons, GND nets and SVG tools",
    href: "/guides/pcb-art/kicad",
    summary: "Copper polygons vs GND nets, KiCad Image Converter, svg2shenzhen, Gerbolyze and PCBmodE workflows.",
    section: "static",
  },
  {
    name: "Hardware build planner",
    href: "/build-planner",
    summary:
      "Pair a board with a project, check the documentation and save a bench checklist with revision links.",
    section: "static",
  },
  {
    href: "/data",
    name: "Catalog data",
    summary:
      "Download verified hardware records in JSON or CSV with license evidence and checksums.",
    section: "data",
  },
  {
    href: "/badge", name: "Featured on ShipAtoms", summary: "Find your project and copy a light or dark README badge that links to its ShipAtoms page.", section: "badges",
  },
  {
    href: "/new", name: "Newly Added", summary: "Browse recent additions across the catalog. Where listing dates are missing, entries use a labeled repository update or firmware verification date.", section: "static",
  },
  {
    href: "/submit", name: "Submit your build", summary: "Share a public hardware repository and teach other builders how to reproduce your work.", section: "badges",
  },
  {
    href: "/badges",
    name: "Project badges",
    summary:
      "Copy a Featured on ShipAtoms badge for a project README or website.",
    section: "badges",
  },
  ...research.map((r) => ({
    href: "/research/" + r.slug,
    name: r.name + " · " + r.topic + " " + r.kind,
    summary: r.summary,
    section: "research",
  })),
  {
    href: "/research",
    name: "Hardware research",
    summary:
      "Papers, benchmarks, datasets and models for PCB design, analog circuits and editable CAD.",
    section: "research",
  },
  {
    href: "/",
    name: "ShipAtoms",
    summary:
      "A field guide to vibe manufacturing, from circuit code to physical hardware.",
    section: "static",
  },
  ...Object.entries(sections).map(([s, [name, summary]]) => ({
    name,
    summary,
    href: "/" + s,
    section: s === "additive-manufacturing" ? "additive" : "static",
  })),
  {
    href: "/esp32-build-planner",
    name: "ESP32 build planner",
    summary:
      "Check parts and manufacturing files from public GitHub projects and download a free build package.",
    section: "static",
  },
  {
    href: "/tools/pcb-art-studio",
    name: "PCB Art Studio",
    summary: "Turn an image into PCB artwork, preview copper, mask and silk on five board shapes, then download Gerbers for fabrication.",
    section: "static",
  },
  {
    href: "/faq",
    name: "ShipAtoms FAQ",
    summary:
      "Answers about the ShipAtoms catalog, ESP32 projects, Physical AI, hardware tools, the MCP server and Field Notes.",
    section: "static",
  },
  {
    href: "/privacy",
    name: "Privacy policy",
    summary: "How ShipAtoms handles analytics, newsletter signups, MCP server logs, affiliate links and browser storage.",
    section: "static",
  },
  {
  href: "/advertise",
    name: "Advertise on ShipAtoms",
    summary: "Reach hardware builders through featured listings, Field Notes and sponsored build guides.",
    section: "static",
  },
  {
href:"/newsletter",name:"ShipAtoms Field Notes",summary:"Weekly hardware projects, bench tests and starter downloads.",section:"newsletter"},
{href:"/newsletter/archive",name:"Field Notes archive",summary:"Read every issue of ShipAtoms Field Notes for hardware projects and hands-on experiments.",section:"newsletter"},
...issues.map(i=>({href:issuePath(i.slug),name:i.title,summary:i.intro,section:"newsletter"})),
{    href: "/blog",
    name: "Vibe manufacturing field notes",
    summary:
      "Practical hardware tutorials for software builders, from the first ESP32 input to an enclosure that fits.",
    section: "blog",
  },
  ...meta.map((p) => ({
    name: p.title,
    summary: p.description,
    href: "/blog/" + p.slug,
    section: "blog",
  })),
  ...categories.map((c) => ({
    name: c.name,
    summary:
      projects.filter((p) => p.category_slug === c.slug).length +
      " ESP32 repositories with project files and license records.",
    href: "/esp32-projects/" + c.slug,
    section: "esp32",
  })),
  ...topics.map((s) => ({
    name: s[0].toUpperCase() + s.slice(1) + " directory",
    summary: (
      {
        board: "Find tools for drawing schematics, designing circuit boards and writing firmware.",
        body: "Explore mechanical CAD tools for designing enclosures and preparing parts for 3D printing.",
        fab: "Find factory APIs, electronic parts search tools and PCB assembly services.",
      } as Record<string, string>
    )[s],
    href: "/directory/" + s,
    section: "directory",
  })),
  ...Array.from({ length: Math.ceil(all.length / pageSize) }, (_, i) => ({
    name:
      "Projects " +
      (i * pageSize + 1) +
      "–" +
      Math.min(all.length, (i + 1) * pageSize),
    summary: "Browse hardware repositories and project descriptions on page " + (i + 1) + " of " + Math.ceil(all.length / pageSize) + ".",
    href: "/sitemap-html/" + (i + 1),
    section: "site-map",
  })),
  ...resourceCards.map((r) => ({ ...r, section: r.tag })),
  ...authors.map(({ name, login, href, description }) => ({
    name: name + " @" + login,
    href,
    summary: "@" + login + " · " + description,
    section: "authors",
  })),
  ...all.map((r) => ({
    ...r,
    summary:
      r.meta + " — " + (profiles[r.href.slice(10)]?.tagline || r.summary),
    section: "projects",
  })),
];
export const mapGroups: Record<string, typeof contentPages> = {
  discoveries: discoveryPages,
  flash: contentPages.filter(p => p.section === "flash"),
  products: contentPages.filter(p => p.section === "products"),
  software: contentPages.filter(p => p.section === "software"),
};
export function mapEntries(slug: string) {
  const [key, number] = slug.split("-");
  const start = (Number(number || key) - 1) * pageSize;
  if (number) return mapGroups[key].slice(start, start + pageSize);
  return all.slice(start, start + pageSize).map(x => ({href:x.href, name:x.meta || x.name}));
}
export const pages = [
  ...contentPages,
  ...Object.entries(mapGroups).flatMap(([key, rows]) =>
    Array.from({ length: Math.ceil(rows.length / pageSize) }, (_, i) => {
      const slug = key + "-" + (i + 1);
      const batch = mapEntries(slug);
      const label = (name: string) => key === "products" ? name.split(" / ").at(-1) : name;
      const range = (i * pageSize + 1) + "–" + (i * pageSize + batch.length);
      return {
        name: key[0].toUpperCase() + key.slice(1) + " " + range,
        href: "/sitemap-html/" + slug,
        section: "site-map",
        summary: "Browse the ShipAtoms " + key + " index, entries " + range +
          ". This section starts with " + label(batch[0].name) + " and ends with " + label(batch.at(-1)!.name) + ".",
      };
    })),
];
export const index = new Map(pages.map((x) => [x.href, x]));
export function pageInfo(path: string) {
  const p = index.get(path)!;
  const card = (shareImages as Record<string, string>)[path];
  const listing = byPath.get(path);
  const photo = card ? base + card : listing ? base + "/api/og/project/" + listing.slug : [
    "/products/open-duck-mini",
    "/products/flipper-zero",
    "/products/m5stack-m5dial",
    "/products/seeed-studio-xiao-esp32s3-sense",
  ].includes(path) ? base + path + ".webp" : undefined;
  const repo = path.startsWith("/projects/") ? projects.find((x) => "/projects/" + x.slug === path)?.repo : undefined;
  const title = searchTitle(path, repo || p.name);
  const description = searchDescription(path, p.summary, candidates(path,p.name));
  const dates = pageDates(path);
  return {
    twitter: { card: "summary_large_image" as const, title, description, images: [photo || base + "/opengraph-image.png?v=b1"] },
    title,
    description,
    alternates: { canonical: base + path },
    openGraph: {
      ...(dates && !path.startsWith("/projects/") ? {type:"article" as const,...dates} : {type:"website" as const}),
      siteName:"ShipAtoms", locale:"en_US",
      title: p.name,
      description,
      url: base + path,
      images: [
        photo ? { url: photo, alt: p.name, ...(card && { width: 1200, height: 630 }) } : { url: base + "/opengraph-image.png?v=b1", alt:"ShipAtoms - From bits to atoms", width: 1200, height: 630 },
      ],
    },
    robots: !p.summary ? { index: false } : undefined,
  };
}
export const endpoints = ["esp32-projects", "vibe-tools"].flatMap((x) => [
  x + ".json",
  x + ".csv",
]);
export function exportRows(type: string) {
  const selected = projects.filter((p) =>
    type === "esp32-projects"
      ? p.groups.includes("ESP32")
      : p.groups.includes("Design tools") || p.groups.includes("MCP"),
  );
  return selected.map((p) => ({
    name: p.name,
    slug: p.slug,
    repo: p.repo,
    url: p.url,
    category: p.category,
    license: p.license,
    stars: p.stars,
    pushed: p.pushed,
    chips: p.chips,
    capabilities: p.capabilities,
    summary: p.summary,
  }));
}
