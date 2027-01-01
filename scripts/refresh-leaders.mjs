#!/usr/bin/env node
// Daily ShipAtoms Leaders refresh.
// Usage: node scripts/refresh-leaders.mjs [--day YYYY-MM-DD] [--offline] [--dry-run] [--wiki PATH] [--force-window]
// Reads data/leaders-roster.json, fetches live GitHub signals, writes
// data/leaders/snapshots/<day>.json (compact), data/leaders.json and data/leaders-changes.json.
// Idempotent: rerunning on the same day replaces that day's snapshot and recomputes from earlier days.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const root = process.cwd();
const readJson = (p, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(root, p), "utf8")); } catch { return fallback; } };
const chicagoDay = (d = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(d);
const day = opt("--day") || chicagoDay();
const dryRun = flag("--dry-run");
const offline = flag("--offline");

// Deploy freeze: never let the daily job commit to main between 8:45 AM and 1:30 PM CT.
const ctMinutes = (() => { const p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()); const h = +p.find((x) => x.type === "hour").value % 24; return h * 60 + +p.find((x) => x.type === "minute").value; })();
if (flag("--commit") && !flag("--force-window") && ctMinutes >= 8 * 60 + 45 && ctMinutes < 13 * 60 + 30) {
  console.error("Refusing --commit during the deploy freeze (8:45 AM to 1:30 PM CT). Run outside that window.");
  process.exit(2);
}

const roster = readJson("data/leaders-roster.json");
if (!roster?.categories) throw Error("data/leaders-roster.json missing");
const projects = readJson("data/projects.json", []);
const software = readJson("data/software.json", []);
const pcbTools = readJson("data/pcb-tools.json", []);
const discoveries = readJson("data/discoveries.json", []);
const products = readJson("data/products.json", []);
const demos = readJson("data/x-demos.json", []);
const cardIndex = readJson("data/card-index.json", { projects: [], previews: [], logos: [], links: {}, devices: {} });

// ---------- catalog lookups ----------
const hrefByRepo = new Map();
const summaryByRepo = new Map();
const remember = (repo, href, summary) => { if (!repo) return; const k = repo.toLowerCase(); if (href && !hrefByRepo.has(k)) hrefByRepo.set(k, href); if (summary && !summaryByRepo.has(k)) summaryByRepo.set(k, summary); };
for (const p of projects) remember(p.repo, "/projects/" + p.slug, p.summary);
for (const p of software) remember(p.repo, p.projectSlug ? "/projects/" + p.projectSlug : "/software/" + p.slug, p.description);
for (const p of pcbTools) if (p.repoUrl?.includes("github.com/")) remember(p.repoUrl.split("github.com/")[1].split("/").slice(0, 2).join("/"), p.href, p.summary);
for (const p of discoveries) remember(p.repo, p.href, p.summary);

function imageFor(href, repo) {
  const links = cardIndex.links || {};
  if (href && Object.hasOwn(links, href)) return links[href];
  if (href?.startsWith("/products/")) return href + ".webp";
  const slug = repo ? repo.toLowerCase().replace("/", "--") : href?.split(/[?#]/)[0].split("/")[2];
  if (!slug) return null;
  const set = (k) => new Set(cardIndex[k] || []);
  if (set("projects").has(slug)) return "/card-media/" + slug + ".webp";
  const org = slug.split("--")[0];
  if (["wled", "micropython", "espressif"].includes(org) && fs.existsSync("public/card-media/" + org + ".webp")) return "/card-media/" + org + ".webp";
  const dev = (cardIndex.devices || {})[slug];
  if (dev) return "/products/" + dev + ".webp";
  if (set("previews").has(slug)) return "/projects/" + slug + ".webp";
  if (set("logos").has(org) && fs.existsSync("public/card-media/" + org + ".webp")) return "/card-media/" + org + ".webp";
  for (const cand of [slug, slug.split("--")[1], org]) if (cand && fs.existsSync("public/card-media/" + cand + ".webp")) return "/card-media/" + cand + ".webp";
  return null;
}

// ---------- boards membership from the product catalog ----------
const boardCategories = new Set(["Development board", "Display", "Vision", "Audio", "Handheld", "Linux computer", "Single-board computer"]);
const boardsCat = roster.categories.find((c) => c.kind === "boards");
if (boardsCat && !boardsCat.members.length) {
  boardsCat.members = products.filter((p) => boardCategories.has(p.category)).map((p) => ({ name: p.name, product: p.slug, href: "/products/" + p.slug }));
}
const softwareByBoard = {};
for (const s of software) for (const h of s.compatibleHardware || []) softwareByBoard[h] = (softwareByBoard[h] || 0) + 1;
const demoText = demos.filter((d) => !d.unavailable).map((d) => ({ text: [d.title, d.summary, d.detail].filter(Boolean).join(" ").toLowerCase(), likes: d.likes || 0, views: d.views || 0, projects: d.projects || [] }));
const boardAliases = (p) => {
  const base = p.name.split(" / ")[0].replace(/\b(rev\d|development kit|iot development kit)\b/gi, "").trim();
  const al = new Set([base.toLowerCase()]);
  const stripped = base.replace(/^(m5stack|seeed studio|lilygo|waveshare|adafruit|arduino|espressif|raspberry pi)\s+/i, "").trim();
  if (stripped.length >= 5) al.add(stripped.toLowerCase());
  return [...al].filter((a) => a.length >= 4);
};

// ---------- snapshots ----------
const snapDir = "data/leaders/snapshots";
fs.mkdirSync(snapDir, { recursive: true });
const snapDays = fs.readdirSync(snapDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => f.slice(0, 10)).sort();
const loadSnap = (d) => readJson(snapDir + "/" + d + ".json", null);
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const ageDays = (date) => (date ? Math.max(0, daysBetween(date.slice(0, 10), day)) : null);

// ---------- live GitHub ----------
const repoSet = new Set();
for (const c of roster.categories) for (const m of c.members) if (m.repo) repoSet.add(m.repo);
const repos = [...repoSet];
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
async function graphql(query) {
  const res = await fetch("https://api.github.com/graphql", { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "ShipAtoms-leaders", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify({ query }), signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw Error("GitHub GraphQL HTTP " + res.status);
  return res.json();
}
const live = {};
const failures = [];
if (!offline) {
  for (let i = 0; i < repos.length; i += 25) {
    const batch = repos.slice(i, i + 25);
    const q = "{" + batch.map((r, j) => { const [o, n] = r.split("/"); return "r" + j + ":repository(owner:" + JSON.stringify(o) + ",name:" + JSON.stringify(n) + "){nameWithOwner stargazerCount forkCount pushedAt createdAt isArchived latestRelease{tagName publishedAt}}"; }).join(" ") + "}";
    let data = null;
    for (let t = 0; t < 3 && !data; t++) { try { const j = await graphql(q); data = j.data; if (!data) throw Error(JSON.stringify(j.errors || j).slice(0, 200)); } catch (e) { if (t === 2) console.warn("batch failed", e.message); } }
    batch.forEach((r, j) => { const v = data?.["r" + j]; if (v) live[r.toLowerCase()] = v; else failures.push(r); });
  }
}

// package downloads recorded by the category-trends job on anton (PyPI/npm, last 7 days)
const adoptionFile = opt("--adoption") || path.join(process.env.HOME || "", "shipatoms-growth-loop/trends-snapshots", day + ".adoption.json");
const adoptionRaw = fs.existsSync(adoptionFile) ? JSON.parse(fs.readFileSync(adoptionFile, "utf8")) : {};
const adoption = {};
for (const [k, v] of Object.entries(adoptionRaw)) adoption[k.toLowerCase()] = [v.kind, v.id, v.downloads, v.days];

const previousToday = loadSnap(day);
const snap = { day, capturedAt: new Date().toISOString(), source: offline ? "offline rerun" : "GitHub GraphQL", repos: {}, adoption: Object.keys(adoption).length ? adoption : previousToday?.adoption || {}, boards: {} };
for (const r of repos) {
  const k = r.toLowerCase();
  const v = live[k];
  if (v) snap.repos[k] = [v.stargazerCount, v.forkCount, v.isArchived ? 1 : 0, (v.pushedAt || "").slice(0, 10), v.latestRelease?.publishedAt?.slice(0, 10) || null, v.latestRelease?.tagName || null, (v.createdAt || "").slice(0, 10)];
  else if (previousToday?.repos?.[k]) snap.repos[k] = previousToday.repos[k];
}
if (failures.length) console.warn("GitHub lookups failed for", failures.length, "repos:", failures.join(", "));
if (!offline && Object.keys(snap.repos).length < repos.length * 0.9) throw Error("Too many GitHub lookups failed; not writing partial leaders");

for (const m of boardsCat?.members || []) {
  const p = products.find((x) => x.slug === m.product);
  if (!p) continue;
  const aliases = boardAliases(p);
  let clips = 0, likes = 0, views = 0;
  const res = aliases.map((a) => new RegExp("(^|[^a-z0-9])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (a === "pico" ? "(?!\\s*(w|2))" : "") + "($|[^a-z0-9])", "i"));
  for (const d of demoText) if (res.some((re) => re.test(d.text)) || d.projects.includes(p.slug)) { clips++; likes += d.likes; views += d.views; }
  snap.boards[p.slug] = [(p.relatedProjects || []).length, softwareByBoard[p.slug] || 0, clips, likes, views];
}

// ---------- X demo engagement per repo ----------
const xBySlug = {};
for (const d of demos) { if (d.unavailable) continue; for (const s of d.projects || []) { const x = (xBySlug[s] ||= { clips: 0, likes: 0, views: 0 }); x.clips++; x.likes += d.likes || 0; x.views += d.views || 0; } }

// ---------- history helpers ----------
const earlierDays = snapDays.filter((d) => d < day);
const history = new Map(earlierDays.map((d) => [d, loadSnap(d)]));
history.set(day, snap);
function baseline(targetDays) {
  // closest earlier snapshot at least targetDays-1 days back, within a tolerance
  const cands = earlierDays.filter((d) => daysBetween(d, day) >= targetDays - 1 && daysBetween(d, day) <= targetDays + 3);
  return cands.length ? cands[cands.length - 1] : null;
}
const base7 = baseline(7), base30 = baseline(30);
const earliest = earlierDays[0] || null;

// percentile of value within list (0..100), ties share the average rank
function percentiles(values) {
  const idx = values.map((v, i) => [v, i]).filter(([v]) => v != null && Number.isFinite(v));
  const out = values.map(() => null);
  if (!idx.length) return out;
  if (idx.length === 1) { out[idx[0][1]] = 50; return out; }
  const sorted = [...idx].sort((a, b) => a[0] - b[0]);
  for (const [v, i] of idx) {
    const below = sorted.filter(([w]) => w < v).length;
    const ties = sorted.filter(([w]) => w === v).length;
    out[i] = (100 * (below + (ties - 1) / 2)) / (idx.length - 1);
  }
  return out;
}
const readable = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
const log = (x) => Math.log10(1 + Math.max(0, x || 0));

function repoSignals(m) {
  const k = m.repo.toLowerCase();
  const cur = snap.repos[k];
  const slug = k.replace("/", "--");
  const x = xBySlug[slug] || null;
  if (!cur) return { missing: true };
  const [stars, forks, archived, pushed, releaseDate, releaseTag, created] = cur;
  const growth = (b) => { const s = b && history.get(b)?.repos?.[k]; return s ? { stars: stars - s[0], from: b, days: daysBetween(b, day), baseStars: s[0] } : null; };
  const g7 = growth(base7), g30 = growth(base30);
  let gSince = null;
  if (!g7) for (const d of earlierDays) { const sn = history.get(d)?.repos?.[k]; if (sn) { gSince = { stars: stars - sn[0], from: d, days: daysBetween(d, day), baseStars: sn[0] }; break; } }
  const ad = snap.adoption?.[k] || null;
  return {
    missing: false, stars, forks, archived: !!archived, pushedAt: pushed || null, lastRelease: releaseTag, lastReleaseAt: releaseDate, createdAt: created || null,
    daysSincePush: ageDays(pushed), daysSinceRelease: ageDays(releaseDate),
    growth7: g7, growth30: g30, growthSince: gSince,
    downloads: ad ? { kind: ad[0], package: ad[1], count: ad[2], days: ad[3] } : null,
    x: x ? { clips: x.clips, likes: x.likes, views: x.views } : null,
  };
}

const WEIGHTS = { momentum: 0.35, adoption: 0.4, quality: 0.25 };
const categories = [];
for (const c of roster.categories) {
  const isBoards = c.kind === "boards";
  const rows = [];
  const unranked = [];
  for (const m of c.members) {
    if (isBoards) {
      const b = snap.boards[m.product];
      if (!b) continue;
      const p = products.find((x) => x.slug === m.product);
      const prevB = earliest ? history.get(earliest)?.boards?.[m.product] : null;
      rows.push({ id: m.product, name: p && p.brand && !m.name.toLowerCase().includes(p.brand.toLowerCase().split(" ")[0]) ? p.brand + " " + m.name : m.name, href: m.href, kind: "board", brand: p?.brand || null, image: fs.existsSync("public/products/" + m.product + ".webp") ? "/products/" + m.product + ".webp" : null,
        signals: { catalogProjects: b[0], softwareGuides: b[1], catalogUses: b[0] + b[1], xClips: b[2], xLikes: b[3], xViews: b[4], usesSince: prevB ? b[0] + b[1] - (prevB[0] + prevB[1]) : null, sinceDay: prevB ? earliest : null, capturedAt: day },
        missingSignals: ["GitHub stars (boards are products, not repositories)", "release activity"] });
      continue;
    }
    if (!m.repo) { unranked.push({ name: m.name, href: m.href || null, kind: m.kind || "Closed source", missingSignals: ["GitHub stars", "star growth", "releases and pushes", "package downloads"] }); continue; }
    const s = repoSignals(m);
    const k = m.repo.toLowerCase();
    const href = m.href || hrefByRepo.get(k) || "https://github.com/" + m.repo;
    const entry = { id: k, name: m.name, repo: m.repo, href, image: imageFor(href.startsWith("/") ? href : null, m.repo), kind: m.kind || null, summary: summaryByRepo.get(k) || null };
    if (s.missing) { unranked.push({ ...entry, missingSignals: ["GitHub data unavailable today"] }); continue; }
    entry.signals = { stars: s.stars, forks: s.forks, capturedAt: day, growth7: s.growth7 ? s.growth7.stars : null, growth7Days: s.growth7 ? s.growth7.days : null, growth30: s.growth30 ? s.growth30.stars : null, growth30Days: s.growth30 ? s.growth30.days : null, growthSince: s.growthSince ? s.growthSince.stars : null, growthSinceDay: s.growthSince ? s.growthSince.from : null, growthSinceDays: s.growthSince ? s.growthSince.days : null, pushedAt: s.pushedAt, daysSincePush: s.daysSincePush, lastRelease: s.lastRelease, lastReleaseAt: s.lastReleaseAt, daysSinceRelease: s.daysSinceRelease, downloads: s.downloads, xClips: s.x?.clips ?? 0, xLikes: s.x?.likes ?? 0, xViews: s.x?.views ?? 0, archived: s.archived };
    entry.growthStatus = s.growth7 ? "7-day" : s.growthSince ? "building" : "building";
    const idle = Math.min(s.daysSincePush ?? Infinity, s.daysSinceRelease ?? Infinity);
    entry.status = s.archived ? "archived" : idle >= 180 ? "stale" : "active";
    rows.push(entry);
  }

  // component scores
  if (isBoards) {
    const ad = percentiles(rows.map((r) => log(r.signals.catalogUses)));
    const xs = percentiles(rows.map((r) => (r.signals.xClips ? log(r.signals.xLikes + 0.01 * r.signals.xViews) : null)));
    const mo = percentiles(rows.map((r) => r.signals.usesSince));
    rows.forEach((r, i) => {
      const adoptionScore = ad[i] ?? 0;
      // Boards without demo clips get a neutral 50 so a missing clip never beats a real one.
      const momentumParts = [mo[i], rows.some((q) => q.signals.xClips) ? xs[i] ?? 50 : null].filter((v) => v != null);
      const momentum = momentumParts.length ? momentumParts.reduce((a, b) => a + b, 0) / momentumParts.length : null;
      r.components = { adoption: r1(adoptionScore), momentum: r1(momentum), quality: null };
      const w = momentum == null ? { adoption: 1 } : { adoption: 0.65, momentum: 0.35 };
      r.score = r1(momentum == null ? adoptionScore : w.adoption * adoptionScore + w.momentum * momentum);
      r.status = "active";
    });
  } else {
    const ad = percentiles(rows.map((r) => log(r.signals.stars + 0.5 * r.signals.forks)));
    const dl = percentiles(rows.map((r) => (r.signals.downloads ? log(r.signals.downloads.count) : null)));
    // growth rate: percent star growth per day over the window
    const gr = percentiles(rows.map((r) => { const s = r.signals; const n = s.growth7 ?? s.growthSince; const d = s.growth7Days ?? s.growthSinceDays; if (n == null || !d) return null; return Math.log10(1 + Math.max(0, n) / d); }));
    const xs = percentiles(rows.map((r) => (r.signals.xClips ? log(r.signals.xLikes + 0.01 * r.signals.xViews) : null)));
    rows.forEach((r, i) => {
      const s = r.signals;
      const adoptionParts = [[ad[i], 0.75], [dl[i], 0.25]].filter(([v]) => v != null);
      const adoptionScore = adoptionParts.length ? adoptionParts.reduce((a, [v, w]) => a + v * w, 0) / adoptionParts.reduce((a, [, w]) => a + w, 0) : 0;
      const pushFresh = s.daysSincePush == null ? 0 : 100 * 2 ** (-s.daysSincePush / 45);
      const relFresh = s.daysSinceRelease == null ? null : 100 * 2 ** (-s.daysSinceRelease / 90);
      const activity = relFresh == null ? pushFresh : 0.6 * pushFresh + 0.4 * relFresh;
      const momentumParts = [[gr[i] ?? 50, 0.7], [activity, 0.3], [xs[i], 0.2]].filter(([v]) => v != null);
      const momentum = momentumParts.reduce((a, [v, w]) => a + v * w, 0) / momentumParts.reduce((a, [, w]) => a + w, 0);
      const quality = activity;
      r.components = { adoption: r1(adoptionScore), momentum: r1(momentum), quality: r1(quality) };
      r.score = r1(WEIGHTS.momentum * momentum + WEIGHTS.adoption * adoptionScore + WEIGHTS.quality * quality);
    });
  }
  const eligible = rows.filter((r) => r.status === "active").sort((a, b) => b.score - a.score || (b.signals.stars ?? b.signals.catalogUses ?? 0) - (a.signals.stars ?? a.signals.catalogUses ?? 0) || a.name.localeCompare(b.name));
  eligible.forEach((r, i) => (r.rank = i + 1));
  const excluded = rows.filter((r) => r.status !== "active").sort((a, b) => (b.signals.stars ?? 0) - (a.signals.stars ?? 0));
  categories.push({ slug: c.slug, name: c.name, short: c.short, kind: isBoards ? "boards" : "github", about: c.about, why: c.why, links: c.links, count: eligible.length, leaders: eligible, excluded, unranked });
}

// ---------- changes vs previous day and vs a week ago ----------
const prevLeaders = readJson("data/leaders.json", null);
let previous = null;
if (prevLeaders && prevLeaders.day < day) previous = prevLeaders;
else if (prevLeaders && prevLeaders.day === day) previous = readJson("data/leaders-previous.json", null);
const weekRef = (() => { const cands = earlierDays.filter((d) => daysBetween(d, day) >= 6); return cands.length ? cands[cands.length - 1] : earlierDays[0] || null; })();
const ranksOf = (lead, slug) => { const c = lead?.categories?.find((x) => x.slug === slug); return c ? new Map(c.leaders.map((r) => [r.id, r.rank])) : null; };
const changes = [];
for (const c of categories) {
  const prevRanks = ranksOf(previous, c.slug);
  for (const r of c.leaders) {
    const pr = prevRanks ? prevRanks.get(r.id) ?? null : null;
    r.previousRank = pr;
    r.change = prevRanks ? (pr == null ? "new" : pr - r.rank) : null;
  }
  if (!previous || !prevRanks) continue;
  const prevTop = previous.categories.find((x) => x.slug === c.slug)?.leaders?.[0];
  const top = c.leaders[0];
  if (top && prevTop && top.id !== prevTop.id) changes.push({ type: "new-leader", category: c.slug, categoryName: c.name, name: top.name, href: top.href, from: prevTop.name });
  for (const r of c.leaders.slice(0, 10)) {
    if (r.previousRank == null && r.rank <= 5) changes.push({ type: "new-top5", category: c.slug, categoryName: c.name, name: r.name, href: r.href, rank: r.rank });
    else if (typeof r.change === "number" && Math.abs(r.change) >= 2) changes.push({ type: r.change > 0 ? "up" : "down", category: c.slug, categoryName: c.name, name: r.name, href: r.href, rank: r.rank, from: r.previousRank, move: r.change });
  }
}
// weekly movers from snapshot of leaders stored per day
const weekLeaders = weekRef ? readJson("data/leaders/ranks/" + weekRef + ".json", null) : null;
const movers = [];
for (const c of categories) {
  const wr = weekLeaders?.ranks?.[c.slug] || null;
  for (const r of c.leaders.slice(0, 10)) {
    const before = wr ? wr[r.id] ?? null : null;
    r.weekRank = before;
    const delta = wr && before != null ? before - r.rank : null;
    r.weekChange = delta;
    const sg = r.signals;
    movers.push({ category: c.slug, categoryName: c.name, name: r.name, href: r.href, image: r.image, rank: r.rank, weekChange: delta, growth: sg.growth7 ?? sg.growthSince ?? null, growthDays: sg.growth7Days ?? sg.growthSinceDays ?? null, stars: sg.stars ?? null });
  }
}
const moversRanked = movers.filter((m) => m.weekChange != null && m.weekChange > 0).sort((a, b) => b.weekChange - a.weekChange).slice(0, 8);
const growthRanked = movers.filter((m) => m.growth != null && m.growth > 0).sort((a, b) => b.growth / Math.max(1, b.stars - b.growth) - a.growth / Math.max(1, a.stars - a.growth));
const seen = new Set();
const growthTop = [];
for (const m of growthRanked) { const key = m.name; if (seen.has(key)) continue; seen.add(key); growthTop.push(m); if (growthTop.length >= 8) break; }

const out = {
  day,
  updatedAt: new Date().toISOString(),
  previousDay: previous?.day || null,
  weekReferenceDay: weekLeaders ? weekRef : null,
  historyStart: earlierDays[0] || day,
  growth: { base7, base30, sinceDay: earliest, note: base7 ? "7-day growth from daily snapshots" : "7-day and 30-day star growth are still building; growth since " + readable(earliest || day) + " is shown instead" },
  method: {
    weights: WEIGHTS,
    summary: "Each score is a 0-100 blend of momentum (35%), adoption (40%) and quality (25%), with every part measured relative to the other entries in the same category.",
  },
  changes,
  movers: moversRanked,
  fastestGrowing: growthTop,
  categories,
};
const ranks = { day, ranks: Object.fromEntries(categories.map((c) => [c.slug, Object.fromEntries(c.leaders.map((r) => [r.id, r.rank]))])) };

// ---------- wiki note ----------
function wikiNote() {
  const lines = [];
  lines.push("---", "status: active", "type: leaderboard", "updated: " + day, "tags: [vibe-manufacturing, shipatoms, leaders, benchmarks, daily]", "---", "");
  lines.push("# Category Leaders", "", "Back to [[08-oss-and-business/Index|08 OSS and Business]] and [[Index|Wiki Home]]. Related: [[02-models-and-benchmarks/Index|02 Models and Benchmarks]], [[08-oss-and-business/Vibe-Manufacturing-Platform-Tracker|Vibe Manufacturing Platform Tracker]], [[03-pcb-and-schematics/Index|03 PCB and Schematics]], [[04-cad-and-enclosures/Index|04 CAD and Enclosures]], [[06-factory-mcps-and-apis/Index|06 Factory MCPs and APIs]].", "");
  lines.push("Public board: [shipatoms.com/leaders](https://shipatoms.com/leaders). Data date: " + day + ". " + out.growth.note + ".", "");
  lines.push("## Method", "", "- Score = 35% momentum + 40% adoption + 25% quality, each scaled 0-100 within the category.", "- Adoption: GitHub stars plus half of forks (log scale), blended with 7-day package downloads where recorded.", "- Momentum: daily star growth rate over the available snapshot window, plus how recently the repo was pushed or released, plus X demo engagement where clips exist.", "- Quality: maintenance freshness, a half-life decay on days since the last push and last release.", "- Archived repos and repos with no push or release in 180 days are marked stale and excluded from leader positions.", "- Boards are ranked on catalog adoption (projects and software guides listing the board) and X demo engagement, because boards are products without repositories.", "- Closed-source tools are listed with the signals they lack and are not given a rank.", "- Benchmark papers mostly score general AI models rather than catalog tools, so no benchmark score is mixed into the ranking.", "");
  lines.push("## Today's number 1 per category", "", "| Category | Leader | Score | Stars | Growth | Page |", "|---|---|---:|---:|---:|---|");
  for (const c of categories) { const t = c.leaders[0]; if (!t) continue; const g = t.signals.growth7 ?? t.signals.growthSince; lines.push("| " + c.name + " | " + t.name + " | " + t.score + " | " + (t.signals.stars ?? "n/a") + " | " + (g ?? (c.kind === "boards" ? "n/a" : "building")) + " | [leaders/" + c.slug + "](https://shipatoms.com/leaders/" + c.slug + ") |"); }
  lines.push("", "## Top 5 per category", "");
  for (const c of categories) {
    lines.push("### " + c.name, "", "| Rank | Name | Score | Stars | 7d growth | Last push | Status |", "|---:|---|---:|---:|---:|---|---|");
    for (const r of c.leaders.slice(0, 5)) lines.push("| " + r.rank + " | " + (r.repo ? "[" + r.name + "](https://github.com/" + r.repo + ")" : r.name) + " | " + r.score + " | " + (r.signals.stars ?? r.signals.catalogUses + " catalog uses") + " | " + (r.signals.growth7 ?? (r.signals.growthSince != null ? r.signals.growthSince + " since " + r.signals.growthSinceDay : "building")) + " | " + (r.signals.pushedAt ?? "n/a") + " | " + r.status + " |");
    if (c.excluded.length) lines.push("", "Excluded (stale or archived): " + c.excluded.map((r) => r.name + " (" + r.status + ")").join(", "));
    if (c.unranked.length) lines.push("", "Not ranked, missing GitHub signals: " + c.unranked.map((r) => r.name).join(", "));
    lines.push("");
  }
  lines.push("## Changes since the previous day", "");
  if (!changes.length) lines.push(previous ? "No leader changes." : "First edition; changes start tomorrow.");
  for (const ch of changes) lines.push("- " + ch.categoryName + ": " + ch.type + " - " + ch.name + (ch.from && typeof ch.from === "string" ? " (was " + ch.from + ")" : "") + (ch.rank ? " at #" + ch.rank : ""));
  lines.push("");
  return lines.join("\n");
}

if (dryRun) {
  console.log(JSON.stringify({ day, categories: categories.map((c) => [c.slug, c.leaders[0]?.name, c.leaders.length, c.excluded.length]), changes }, null, 1));
} else {
  fs.mkdirSync("data/leaders/ranks", { recursive: true });
  if (prevLeaders && prevLeaders.day < day) fs.writeFileSync("data/leaders-previous.json", JSON.stringify({ day: prevLeaders.day, categories: prevLeaders.categories.map((c) => ({ slug: c.slug, leaders: c.leaders.map((r) => ({ id: r.id, rank: r.rank, name: r.name })) })) }) + "\n");
  fs.writeFileSync(snapDir + "/" + day + ".json", JSON.stringify(snap) + "\n");
  fs.writeFileSync("data/leaders/ranks/" + day + ".json", JSON.stringify(ranks) + "\n");
  fs.writeFileSync("data/leaders.json", JSON.stringify(out) + "\n");
  fs.writeFileSync("data/leaders-changes.json", JSON.stringify({ day, previousDay: out.previousDay, changes, movers: moversRanked, fastestGrowing: growthTop }, null, 1) + "\n");
  // prune snapshots older than 45 days
  for (const d of snapDays) if (daysBetween(d, day) > 45) { fs.rmSync(snapDir + "/" + d + ".json"); fs.rmSync("data/leaders/ranks/" + d + ".json", { force: true }); }
  const defaultWiki = path.join(process.env.HOME || "", "Obsidian/vibe-manufacturing-wiki/08-oss-and-business/category-leaders.md");
  const wiki = opt("--wiki") || (fs.existsSync(path.dirname(defaultWiki)) ? defaultWiki : null);
  if (wiki) { fs.mkdirSync(path.dirname(wiki), { recursive: true }); fs.writeFileSync(wiki, wikiNote()); }
  fs.writeFileSync("data/leaders-wiki.md", wikiNote());
  console.log("Leaders " + day + ": " + categories.length + " categories, " + changes.length + " changes. " + out.growth.note);
  for (const c of categories) console.log("  " + c.slug + ": " + (c.leaders[0]?.name || "-") + " (" + c.leaders.length + " ranked, " + c.excluded.length + " excluded, " + c.unranked.length + " unranked)");
}

if (flag("--commit") && !dryRun) {
  const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
  git("add", "data/leaders.json", "data/leaders-changes.json", "data/leaders-previous.json", "data/leaders");
  if (!git("diff", "--cached", "--name-only")) { console.log("No data changes to commit"); }
  else {
    git("-c", "user.name=sontakey", "-c", "user.email=359206+sontakey@users.noreply.github.com", "commit", "-m", "Refresh Leaders board for " + day);
    git("pull", "--rebase", "origin", "main");
    git("push", "origin", "HEAD:main");
    console.log("Pushed leaders data for " + day);
  }
}
