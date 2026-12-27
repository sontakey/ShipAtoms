import fs from "node:fs";
const read = (p) => JSON.parse(fs.readFileSync(p));
const sources = read("data/sources.json");
const projects = read("data/projects.json");
const fields = [
  "ESP32 & Embedded",
  "3D Printing & Motion",
  "Robotics & Actuation",
  "EDA, PCB & CAD",
  "Smart Home & IoT",
  "Displays, Audio & Wearables",
  "RF, Mesh & Comms",
  "Fab APIs & MCPs",
];
function field(p) {
  const text = p.name + " " + p.summary;
  if (p.groups.includes("MCP") || p.category === "Parts & fabrication")
    return 7;
  if (/robot|servo|quadruped|actuator|stepper|drone/i.test(text)) return 2;
  if (/PCB design|Mechanical CAD|Parametric CAD/.test(p.category)) return 3;
  if (p.groups.includes("Additive")) return 1;
  if (
    /home assistant|esphome|smart home|mqtt|home automation|smart plug/i.test(
      text,
    )
  )
    return 4;
  if (
    p.category_slug === "wireless-mesh-rf-security" ||
    /\b(lora|mesh|zigbee|radio)\b/i.test(text)
  )
    return 6;
  if (
    /display|screen|wearable|watch|e-?ink|audio|synth|speaker|music|camera|headphone/i.test(
      text,
    ) ||
    p.category_slug === "wearables-health"
  )
    return 5;
  return 0;
}
const clean = (s) =>
  typeof s === "string"
    ? s
        .replace(
          /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3\u200D]/gu,
          "",
        )
        .replace(/\s+/g, " ")
        .trim()
    : s;
const out = {};
for (const [slug, works] of Object.entries(
  Object.groupBy(projects, (p) => p.repo.split("/")[0].toLowerCase()),
).sort(([a], [b]) => a.localeCompare(b))) {
  const a = Object.fromEntries(
    Object.entries(read(".cache/authors/" + slug + ".json")).map(([k, v]) => [
      k,
      clean(v),
    ]),
  );
  const scores = fields.map(
    (_, i) => works.filter((p) => field(p) === i).length,
  );
  const primary = works
    .map(field)
    .find((i) => scores[i] === Math.max(...scores));
  const p = works.find((p) => field(p) === primary);
  const context = [a.location, a.company].filter(Boolean).join(" · ");
  const more = works
    .filter((x) => x !== p)
    .slice(0, 3)
    .map((x) => x.name);
  const focus = [
    "embedded systems",
    "3D printing and motion control",
    "robotics and actuation",
    "circuit and mechanical design",
    "connected home devices",
    "displays, audio and wearable electronics",
    "wireless communication",
    "fabrication tools and APIs",
  ][primary];
  const source = sources[p.slug];
  const format = Object.keys(source.files).filter((k) =>
    [
      "KiCad board",
      "Schematic",
      "Altium board",
      "STEP",
      "STL",
      "OpenSCAD",
      "FreeCAD",
      "Gerber",
      "3MF",
      "Parts list",
    ].includes(k),
  );
  const list = new Intl.ListFormat("en");
  const evidence = format.length
    ? "The " +
      p.name +
      " repository includes " +
      list.format(
        format
          .slice(0, 3)
          .map((k) => (k.toLowerCase() === "schematic" ? "schematic" : k)),
      ) +
      " files."
    : source.boards.length
      ? "Its PlatformIO configuration lists " +
        list.format(source.boards) +
        " as build targets."
      : source.mentions.length
        ? "The " +
          p.name +
          " README covers " +
          list.format(source.mentions.slice(0, 3)) +
          "."
        : "";
  const summary = [
    (a.name || a.login) +
      (context ? " (" + context + ")" : "") +
      " works on " +
      focus +
      " through " +
      p.name +
      ".",
    p.summary.replace(/[.!]?$/, "."),
    evidence,
    more.length
      ? "Other indexed projects include " + list.format(more) + "."
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  out[slug] = {
    ...a,
    field: fields[primary],
    summary,
    description: [summary, a.bio].filter(Boolean).join(" "),
  };
}
fs.writeFileSync("data/authors.json", JSON.stringify(out, null, 2) + "\n");
console.log(
  Object.keys(out).length,
  fields.map((k) => Object.values(out).filter((a) => a.field === k).length),
);
