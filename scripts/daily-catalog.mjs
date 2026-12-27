import fs from "node:fs";
// Reuse edited ShipAtoms project profiles. Never turn a scraped title into public copy.
export function shortlist(projects, reviewed, leads, date) {
  const dir = "data/profiles";
  if (!fs.existsSync(dir)) return reviewed;
  const profiles = Object.assign(
    {},
    ...fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(fs.readFileSync(dir + "/" + f))),
  );
  const named = new Set(reviewed.map((i) => i.repo.toLowerCase()));
  const linked = new Set(
    leads
      .filter((l) => l.source !== "Catalog" && l.repo)
      .map((l) => l.repo.toLowerCase()),
  );
  const eligible = [];
  for (const p of projects) {
    const profile = profiles[p.slug];
    if (
      !profile?.tagline ||
      !profile.overview?.length ||
      !profile.setupAndUsage?.length ||
      named.has(p.repo.toLowerCase())
    )
      continue;
    const text = p.summary + " " + profile.tagline;
    if (
      !/\bAI\b|\bMCP\b|\bLLM\b|neural|inference|machine learning|reinforcement learning/i.test(
        text.replace(/AI.thinker/gi, ""),
      )
    )
      continue;
    const [category, related] = /kicad|pcb|schematic|circuit/i.test(text)
      ? ["PCB", "/directory/board"]
      : /cad\b|mesh|blender/i.test(text)
        ? ["CAD", "/directory/body"]
        : /printer|slicer|printing/i.test(text)
          ? ["Fabrication", "/additive-manufacturing"]
          : /\bmcp\b/i.test(text)
            ? ["Design tools", "/fab-mcps"]
            : p.groups.includes("ESP32")
              ? ["Edge AI", "/esp32-projects"]
              : ["Edge AI", "/directory"];
    eligible.push({
      repo: p.repo,
      name: p.name,
      category,
      related,
      device: null,
      aliases: [],
      what: profile.tagline + " " + profile.overview[0],
      hack: profile.setupAndUsage.at(-1),
    });
  }
  // Keep anonymous GitHub requests bounded. Direct discoveries take priority over rotation.
  const offset =
    (Math.floor(Date.parse(date) / 86400000) * 10) %
    Math.max(eligible.length, 1);
  const rotating = eligible.slice(offset).concat(eligible.slice(0, offset));
  rotating.sort(
    (a, b) =>
      Number(linked.has(b.repo.toLowerCase())) -
      Number(linked.has(a.repo.toLowerCase())),
  );
  console.log(
    eligible.length,
    "additional catalog profiles screened,",
    Math.min(10, eligible.length),
    "selected for live verification",
  );
  return [...reviewed, ...rotating.slice(0, 10)];
}
