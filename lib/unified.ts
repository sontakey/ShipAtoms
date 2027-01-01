import { iterxPages } from "./iterx";
import { hardwareGroups } from "./hardwareGroups";
import aiProjects from "@/data/ai-categories.json";
import { cardMedia } from "./cardMedia";
import physical from "@/data/physical-ai.json";
import { guides } from "./physical-ai";
import { discoveries } from "./discoveries";

import { voiceBySlug, voiceTopic } from "./voice";
import { pcbTools, pcbProfiles, pcbHub } from "./pcb";
import { wearables } from "./wearables";
import { foreground } from "./sceneFor";
import { date as articleDate } from "./blog";
import { projectCard } from "./catalog";
import projects from "@/data/projects.json";
import studies from "@/data/research.json";
import posts from "./blog/meta.json";
import { products, software, repoPath, productPath } from "./bench";
import { platforms } from "./platforms";
import { platformsFor } from "./membership";
import {
  norm,
  token,
  type Item,
  type Key,
  types,
  hubs,
  match,
} from "./filters";
export const labels: Record<Key, Record<string, string>> = {
  type: types,
  brand: {},
  chip: {},
  device: {},
  topic: {},
  license: {},
};
const stack = "m5stack-stackchan";
const unique = (a: string[]) => [...new Set(a.filter(Boolean))];
function make(
  type: keyof typeof types,
  slug: string,
  name: string,
  summary: string,
  topic: string[],
  date: string,
  score: number,
  devices: string[],
  extra: string[] = [],
  brand: string[] = [],
  chip: string[] = [],
  license: string[] = [],
  image = "",
): Item {
  const href =
    "/" +
    {
      hardware: "products",
      project: "projects",
      software: "software",
      research: "research",
    }[type] +
    "/" +
    slug;
  const device = unique(devices);
  const boards = products.filter((b) => device.includes(b.slug));
  for (const b of boards)
    labels.device[b.slug] = b.name.startsWith(b.brand)
      ? b.name
      : b.brand + " " + b.name;
  function ids(k: Key, values: string[]) {
    return unique(
      values.filter(Boolean).map((v) => {
        const id = token(v);
        labels[k][id] ??= v;
        return id;
      }),
    );
  }
  const f = {
    type: [type],
    device,
    brand: ids("brand", [...brand, ...boards.map((b) => b.brand)]),
    chip: ids("chip", [
      ...chip,
      ...boards.map(
        (b) => b.chip.match(/ESP32-[SCH]\d|RP2\d{3}/i)?.[0] || b.chip,
      ),
    ]),
    topic: ids(
      "topic",
      boards.some((b) => b.collection === "microduck")
        ? [...topic, "Microduck"]
        : topic,
    ),
    license: ids("license", license),
  };
  const terms = norm(
    [
      name,
      slug,
      summary,
      ...extra,
      ...boards.map((b) => b.name),
      ...(device.includes(stack) ? ["K151", "M5StackChan"] : []),
      ...Object.values(f).flat(),
    ].join(" "),
  );
  return { href, name, summary, date, score, terms, image: image || cardMedia(href) || "", ...f };
}
function physicalType(x: (typeof guides)[number]): keyof typeof types {
  if (["crazyflie-2-1", "feetech-sts3215"].includes(x.slug)) return "hardware";
  if (["Robot model", "Dataset", "World model"].includes(x.type)) return "research";
  if (["Arm", "Humanoid"].includes(x.type) ||
      ["lekiwi", "xlerobot", "stanfordquadruped", "linorobot2", "diffbot",
       "universal-manipulation-interface-umi"].includes(x.slug)) return "project";
  return "software";
}
const rows: Item[] = [
  ...guides.map(x => ({
    ...make(
      physicalType(x), x.slug, x.name, x.summary, ["Physical AI", x.type],
      "2026-12-27", 0, [], [x.difficulty, ...x.openness], [], [], [x.license],
    ),
    href: x.href,
  })),
  {
    ...make("software", "pcb-tools", pcbHub.name, pcbHub.summary,
      ["PCB", "EDA", "Tools"], "2026-12-27", 0, []),
    href: pcbHub.href,
  },
  ...pcbProfiles.map((t) =>
    make(
      "software", t.slug, t.name, t.summary,
      ["PCB", "EDA", t.category, ...(t.delivery.includes("MCP") ? ["MCP"] : [])],
      "2026-12-27", 0, [],
      [...t.formats, ...t.delivery, t.source, t.filePrivacy, t.repoUrl || ""],
      [], [], t.license === "Unknown" ? [] : [t.license],
    ),
  ),
  make("software","electronic-parts-3d","Electronic Parts 3D","Find a free 3D model of your board or connector, line it up inside a case and check that the cable fits before you print.",["CAD","3D Printing","MCP"],"2026-12-31",0,[],["sin1n24 Akizuki M5Stack STEP STL 3MF enclosure"]),
  make("software","solidcraft","SolidCraft","Design a parametric enclosure, adjust its dimensions and export it for CAD or 3D printing.",["CAD","3D Printing","Tools","MCP"],"2026-12-27",23226,[],["Tangency Labs Rust STEP 3MF solidcraft-cli"],[],[],["MIT","Apache-2.0"]),
  ...iterxPages.map(p => make(
    p.section === "products" ? "hardware" : "software", p.slug, p.name, p.summary,
    p.topics, "2027-01-01", p.stars, [], p.keywords, ["IterxAI"],
    p.section === "software" ? ["ESP32"] : [], p.license,
  )),
  make("software","pcbx","PCBX","View and convert current and legacy PCB layouts and schematics in your browser.",["PCB","EDA","Tools","MCP"],"2026-12-27",0,[],["KiCad Altium Gerber EAGLE OrCAD Protel P-CAD converter"]),
  make("software","esphub","EspHub","Build and roll back ESP32 firmware over the air with an MCP server.",["ESP32","Tools","MCP"],"2026-12-27",0,[],[],["Espressif"],["ESP32"]),
  ...products.map((b) =>
    make(
      "hardware",
      b.slug,
      b.name,
      b.summary,
      [b.category],
      b.image.verifiedDate,
      (b.relatedProjects.length + b.compatibleSoftware.length) * 100,
      [b.slug],
      b.frameworks instanceof Array ? b.frameworks : [b.frameworks],
      [],
      [],
      [],
      b.image.path,
    ),
  ),
  ...projects.map((p) => {
    const s = software.find((r) => r.projectSlug === p.slug);
    const devices = products
      .filter(
        (b) =>
          (b.relatedProjects.some(id => id === p.slug) &&
            (b.slug !== stack ||
              p.slug.includes("stackchan") ||
              p.slug.includes("stack-chan"))) ||
          s?.compatibleHardware.includes(b.slug),
      )
      .map((b) => b.slug);
    const voice = voiceBySlug.get(p.slug);
    if (voice?.devices.includes("StackChan")) devices.push(stack);
    return make(
      "project",
      p.slug,
      p.repo,
      p.summary,
      [p.category, ...(voice ? [voiceTopic,voice.group,voice.processing] : []), ...(p.category !== "Open-Source Wearables" && wearables.some(w=>w.slug===p.slug) ? ["Open-Source Wearables"] : []), ...(s ? [s.category, ...s.topics] : [])],
      p.pushed,
      p.stars,
      devices,
      [
        ...p.groups,
        ...p.capabilities,
        p.name,
        ...(s?.topics || []),
        s?.description || "",
      ],
      platformsFor(p).map((m) => m.name),
      p.chips,
      [p.license],
      foreground(projectCard(p).img),
    );
  }),
  ...software
    .filter((s) => !s.projectSlug)
    .map((s) =>
      make(
        "software",
        s.slug,
        s.repo,
        s.description,
        [s.category, ...s.topics, ...(voiceBySlug.has(s.slug) ? [voiceTopic] : [])],
        s.pushedAt,
        s.stars,
        [
          ...s.compatibleHardware,
          ...(s.topics.some((topic) => topic === "stackchan") ? [stack] : []),
        ],
        [s.language || ""],
        [],
        [],
        [s.license],
        cardMedia(repoPath(s)),
      ),
    ),
  ...studies.map((r) =>
    make(
      "research",
      r.slug,
      r.name,
      r.summary,
      [r.topic, r.kind],
      r.date,
      0,
      [],
      [r.title],
      [],
      [],
      [r.paperLicense],
    ),
  ),
  ...posts.map((p) => ({
    ...make(
      "research",
      p.slug,
      p.title,
      p.description,
      [p.topic],
      articleDate,
      0,
      [],
    ),
    href: "/blog/" + p.slug,
  })),
];
for (const t of pcbTools.filter(t => t.existing)) {
  const row = rows.find(r => r.href === t.href);
  if (row) {
    row.terms += norm([t.name,t.category,...t.formats,...t.delivery,t.summary].join(" "));
    row.topic = unique([...row.topic,"pcb","eda"]);
  }
}
const discoveryTopic = "X hardware discoveries";
labels.topic[token(discoveryTopic)] = discoveryTopic;
const canonical = new Map(rows.map(r => [r.href, r]));
labels.topic["ai-hardware"] = "AI hardware";
for (const group of hardwareGroups) {
  for (const [href] of group.devices) {
    const row = canonical.get(href)!;
    row.topic.push("ai-hardware");
    row.terms += norm("AI hardware " + group.name);
  }
}
for (const d of discoveries) {
  let row = canonical.get(d.href);
  if (!row) {
    if (!d.name || !d.summary) throw new Error("Missing catalog target " + d.href);
    row = {
      ...make("project", d.repo, d.name, d.summary, d.topics, d.date!, d.stars!,
        d.devices!, [d.repo], platforms.filter(p => d.platforms?.includes(p.slug)).map(p => p.name), d.chips!, [d.license!]),
      href: d.href,
      image: cardMedia(d.href) || "",
    };
    rows.push(row);
  }
  const voice = voiceBySlug.get(d.href.split("/")[2]);
  for (const topic of [discoveryTopic, ...d.topics, ...(voice ? [voiceTopic, voice.group, voice.processing] : [])]) {
    const id = token(topic);
    labels.topic[id] ??= topic;
    if (!row.topic.includes(id)) row.topic.push(id);
    row.terms += norm(topic);
  }
}
for (const entry of physical) {
  // The interactive Microduck hub already has a hardware record in the catalog.
  const href = entry.href === "/microduck" ? "/products/pollen-robotics-microduck" : entry.href;
  const row = rows.find(r => r.href === href);
  if (row && !row.topic.includes("physical-ai")) {
    row.topic.push("physical-ai");
    row.terms += norm("Physical AI " + entry.name);
  }
}
// Give existing catalog records a topic without creating duplicate project pages.
for (const [slug, title, terms] of [
  ["ai-smart-home", "AI smart home", "automation Home Assistant"],
  ["ai-underwater-robots", "Underwater robots", "marine robotics underwater AI fish detection sonar AUV ROV ArduSub subsea navigation"],
  ["ai-precision-agriculture", "Crop monitoring", "plant phenotyping crop monitoring irrigation NDVI soil moisture"],
  ["ai-audio-dsp", "AI audio & DSP", "neural guitar pedal synthesizer MIDI Daisy Seed I2S"],
  ["ai-3d-printing", "AI 3D printing", "additive manufacturing Klipper Bambu Obico slicer spaghetti detection"],
  ["open-biosignal-ai", "Biosignal AI", "BCI EEG EMG ECG PPG EDA BioAmp"],
  ["ai-eink-gadgets", "AI e-ink gadgets", "epaper e-paper ambient desk dashboards"],
  ["ai-lab-instruments", "AI lab instruments", "bench test measurement debugging automation"],
  ["ai-drones-rovers", "AI drones & rovers", "autonomous navigation flight"],
] as const) {
  const links = new Set(aiProjects[slug].flatMap(p => p.links));
  labels.topic[slug] = title;
  for (const row of rows) {
    if (!links.has(row.href)) continue;
    row.topic.push(slug);
    row.terms += norm(title + " " + terms);
  }
}
export const items = rows.sort((a, b) => b.score - a.score);
const graph = new Map(items.map((x) => [x.href, new Set<string>()]));
function connect(a: string, b: string) {
  if (a !== b && graph.has(a) && graph.has(b)) {
    graph.get(a)!.add(b);
    graph.get(b)!.add(a);
  }
}
for (const topic of ["kicad","robotics"]) {
  const peers = items.filter(x => x.topic.includes(topic) && x.type[0] === "software");
  for (const a of peers) for (const b of peers) connect(a.href,b.href);
}
for (const peer of [
  "/projects/build123d--build123d",
  "/projects/cadquery--cadquery",
  "/projects/openscad--openscad",
  "/projects/kittycad--modeling-app",
  "/projects/pzfreo--build123d-mcp",
  "/projects/thinkartwork--print3d",
  "/projects/mfranzon--print3d",
]) connect("/software/solidcraft", peer);
for (const peer of [
  "/projects/build123d--build123d",
  "/projects/cadquery--cadquery",
  "/projects/openscad--openscad",
  "/projects/mfranzon--print3d",
  "/software/solidcraft",
  "/blog/text-to-cad",
]) connect("/software/wrong-nebula--sculta", peer);
for (const peer of [
  "/projects/wavenumber-eng--altium_monkey",
  "/projects/wavenumber-eng--kicad_monkey",
  "/software/kicad--kicad-source-mirror",
  "/projects/mixelpixx--kicad-mcp-server",
  "/blog/kicad-mcp",
]) connect("/software/pcbx", peer);
for (const peer of [
  "thinkartwork--print3d",
  "ahujasid--mcp-for-blender",
  "bambulab--bambustudio",
  "prusa3d--prusaslicer",
  "orcaslicer--orcaslicer",
  "dmontgomery40--bambu-printer-mcp",
]) connect("/projects/mfranzon--print3d", "/projects/" + peer);
connect("/software/esphub","/software/espressif--esp-idf");
for (const x of items)
  for (const d of x.device) connect(x.href, "/products/" + d);
for (const b of products)
  for (const p of b.relatedProjects) connect(productPath(b), "/projects/" + p);
for (const r of studies)
  for (const p of r.projects) connect("/research/" + r.slug, "/projects/" + p);
for (const p of posts) connect("/blog/" + p.slug, "/projects/" + p.media);
for (const s of software)
  for (const b of products)
    if (s.compatibleHardware.includes(b.slug))
      for (const p of b.relatedProjects) connect(repoPath(s), "/projects/" + p);
for (const h of hubs.filter((h) => h.filter.device)) {
  const cluster = items.filter((x) => match(x, h.filter));
  for (const x of cluster)
    for (const y of cluster)
      if (x.type[0] === "project") connect(x.href, y.href);
}
export function related(href: string) {
  return items.filter((x) => graph.get(href)?.has(x.href));
}
export const catalogPages = [
  {
    name: "Microduck",
    href: "/microduck",
    summary:
      "Meet Pollen Robotics’ walking robot, try six poses and explore open biped projects.",
  },
  {
    name: "Unified catalog",
    href: "/catalog",
    summary:
      "Search hardware, projects, software and research by device, platform, chip, topic and license.",
  },
  {
    name: "Device collections",
    href: "/collections",
    summary: "Explore hardware, projects and tools by device family.",
  },
  ...hubs.map((h) => ({
    name: h.slug === "ai-hardware" ? h.name : h.name + " collection",
    href: "/collections/" + h.slug,
    summary: h.summary,
  })),
].map((p) => ({ ...p, section: "collections" }));
