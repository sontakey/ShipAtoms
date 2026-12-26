// ShipAtoms — search overlay (⌘K / Ctrl+K), library filters, working micro-tools.
const INDEX_URL = "/assets/search-index.json?v=" + (window.__SA_V || "");
let INDEX = [];
async function loadIndex() {
  if (INDEX.length) return INDEX;
  try { INDEX = await (await fetch(INDEX_URL)).json(); } catch (e) { INDEX = []; }
  return INDEX;
}
function openSearch() {
  const ov = document.getElementById("searchOverlay"); if (!ov) return;
  ov.classList.add("open"); const inp = document.getElementById("searchInput"); inp.value = ""; renderResults("");
  setTimeout(() => inp.focus(), 30);
}
function closeSearch() { const ov = document.getElementById("searchOverlay"); if (ov) ov.classList.remove("open"); }
async function renderResults(q) {
  const box = document.getElementById("searchResults"); if (!box) return;
  const idx = await loadIndex(); q = (q || "").trim().toLowerCase();
  const hits = (q ? idx.filter(e => (e.title + " " + e.kind + " " + (e.kw || "")).toLowerCase().includes(q)) : idx.slice(0, 8)).slice(0, 12);
  box.innerHTML = hits.length
    ? hits.map(e => `<a href="${e.url}"><b>${e.title}</b><span>${e.kind} · ${e.url}</span></a>`).join("")
    : `<a href="#" onclick="return false"><b>No matches</b><span>Try “esp32”, “tolerance”, “benchmark” or “3mf”</span></a>`;
}
document.addEventListener("keydown", async e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
  if (e.key === "Escape") closeSearch();
});
document.addEventListener("DOMContentLoaded", () => {
  // Modal-style fade-in on scroll (v2-fade-in / out-quart), reduced-motion safe.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const els = document.querySelectorAll(".card");
    els.forEach(el => el.classList.add("reveal"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
    els.forEach(el => io.observe(el));
  }
  const inp = document.getElementById("searchInput"); if (inp) inp.addEventListener("input", () => renderResults(inp.value));
  const ov = document.getElementById("searchOverlay"); if (ov) ov.addEventListener("click", e => { if (e.target === ov) closeSearch(); });
  const hamb = document.getElementById("hamb"); if (hamb) hamb.addEventListener("click", () => document.getElementById("navlinks").classList.toggle("open"));
  // Library instrument: search, facets, toggles, sort, table/cards.
  const table = document.getElementById("libTable");
  if (table) {
    const $ = id => document.getElementById(id);
    const q = $("libQ"), cat = $("libCat"), chip = $("libChip"), hw = $("libHw"), lic = $("libLic"), sort = $("libSort");
    const onlyNew = $("onlyNew"), onlyPcb = $("onlyPcb"), onlyCad = $("onlyCad"), onlyKicad = $("onlyKicad");
    const tbody = table.querySelector("tbody"), grid = $("libGrid"), deck = $("libDeck");
    function visible(r) {
      return (!q.value || r.dataset.search.includes(q.value.toLowerCase())) &&
        (!cat.value || r.dataset.cat === cat.value) &&
        (!chip.value || r.dataset.chips.includes(chip.value)) &&
        (!hw.value || r.dataset.hw === hw.value) &&
        (!lic.value || r.dataset.license === lic.value) &&
        (!onlyNew.checked || r.dataset.new === "1") &&
        (!onlyPcb.checked || r.dataset.pcb === "1") &&
        (!onlyCad.checked || r.dataset.cad === "1") &&
        (!onlyKicad.checked || r.dataset.kicad === "1");
    }
    function cardFromRow(r) {
      const a = r.querySelector("td a"), name = a.textContent.trim(), repo = r.querySelector("td .mono").textContent.trim();
      const cells = [...r.querySelectorAll("td")];
      return `<a class="card" href="${a.getAttribute("href")}"><span class="tag">${cells[2].textContent.trim()}</span><h3>${name}</h3><p class="mono" style="font-size:12.5px">${repo}</p><p>${r.dataset.summary || ""}</p><div class="meta"><span>${cells[1].textContent.trim().split("\n")[0]}</span><span>${cells[3].textContent.trim()}</span><span>${cells[4].textContent.trim()}</span></div></a>`;
    }
    function apply() {
      const rows = [...tbody.querySelectorAll("tr")].filter(visible);
      const by = sort.value;
      rows.sort((x, y) => by === "stars" ? +y.dataset.stars - +x.dataset.stars
        : by === "newest" ? y.dataset.pushed.localeCompare(x.dataset.pushed)
        : by === "oldest" ? x.dataset.pushed.localeCompare(y.dataset.pushed)
        : x.querySelector("td a").textContent.localeCompare(y.querySelector("td a").textContent));
      tbody.querySelectorAll("tr").forEach(r => r.style.display = "none");
      rows.forEach(r => { r.style.display = ""; tbody.appendChild(r); });
      if (grid && document.body.classList.contains("gridview")) grid.innerHTML = rows.map(cardFromRow).join("") || '<p class="mut">No projects match — loosen a filter.</p>';
      const cnt = $("libCount"); if (cnt) cnt.textContent = rows.length;
    }
    [q, cat, chip, hw, lic, sort].forEach(el => el.addEventListener("input", apply));
    [onlyNew, onlyPcb, onlyCad, onlyKicad].forEach(el => el.addEventListener("change", apply));
    document.querySelectorAll("[data-cat-chip]").forEach(b => b.addEventListener("click", () => {
      const wasOn = b.classList.contains("on") && b.dataset.catChip !== "";
      document.querySelectorAll("[data-cat-chip]").forEach(x => x.classList.remove("on"));
      if (wasOn) { cat.value = ""; document.querySelector('[data-cat-chip=""]').classList.add("on"); }
      else { b.classList.add("on"); cat.value = b.dataset.catChip; }
      apply();
    }));
    const setView = v => {
      document.body.classList.toggle("gridview", v === "grid");
      $("viewTable").classList.toggle("on", v === "table"); $("viewGrid").classList.toggle("on", v === "grid");
      if (v === "grid") apply();
    };
    $("viewTable").addEventListener("click", () => setView("table"));
    $("viewGrid").addEventListener("click", () => setView("grid"));
    // Deep link: /library/?cat=<slug> preselects the category.
    const preset = new URLSearchParams(location.search).get("cat");
    if (preset && [...cat.options].some(o => o.value === preset)) { cat.value = preset; apply(); }
  }
  // Spotlight cards (React Bits pattern): light follows the pointer.
  document.addEventListener("pointermove", e => {
    const c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px");
    c.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
  // Animated counters.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const cio = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting) return; const el = en.target, end = +el.dataset.count, t0 = performance.now();
      (function tick(t) { const p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString(); if (p < 1) requestAnimationFrame(tick); })(t0);
      cio.unobserve(el);
    }), { threshold: .5 });
    document.querySelectorAll("[data-count]").forEach(el => cio.observe(el));
  }
  // Terminal: cycle three real build-log scripts, typing line by line.
  const tl = document.getElementById("workloadLines");
  if (tl && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const scripts = [
      ["$ shipatoms build --recipe desk-display", '<span class="cy">→ parametric CAD generated</span> · <span class="ok">DRC pass</span> · <span class="ok">ERC pass</span>', '<span class="cy">→ 3MF exported</span> · print profile: PETG, 0.2 mm', '<span class="cy">→ firmware flashed</span> via browser flasher', '<span class="ok">✓ assembled — receipts recorded</span>'],
      ["$ shipatoms benchmark --prompt gridfinity-case", '<span class="cy">→ 5 tools, same prompt</span> · frozen before run', '<span class="cy">→ printing outputs</span> · same printer, same filament', '<span class="ok">✓ scored — failures published</span>'],
      ["$ shipatoms recipe --check smartknob", '<span class="cy">→ 3MF present</span> · parts list complete', '<span class="cy">→ browser flasher</span> · verified cost $38.40', '<span class="ok">✓ print-verified — 2 attempts</span>'],
    ];
    let si = 0;
    (function cycle() {
      tl.innerHTML = ""; let li = 0;
      (function nextLine() {
        if (li < scripts[si].length) {
          const d = document.createElement("div"); d.innerHTML = scripts[si][li++];
          tl.appendChild(d); setTimeout(nextLine, 620);
        } else setTimeout(() => { si = (si + 1) % scripts.length; cycle(); }, 3600);
      })();
    })();
  }
  // Pipeline instrument: click a stage, detail panel swaps.
  document.querySelectorAll("[data-pipe]").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll("[data-pipe]").forEach(b => b.classList.remove("on"));
    btn.classList.add("on");
    const panel = document.getElementById("pipePanel");
    if (panel) panel.innerHTML = `<b style="font-size:17px">${btn.dataset.title}</b><p class="mut" style="margin-top:6px">${btn.dataset.detail}</p><p class="mono" style="font-size:12px;color:var(--amber);margin-top:10px">Gate: ${btn.dataset.gate}</p>`;
  }));
  // Tool 1: tolerance / heat-set insert — live.
  const t = document.getElementById("insertCalc");
  if (t) {
    const INSERTS = { 2: { hole: 4.0, depth: 4.5 }, 3: { hole: 5.0, depth: 5.5 }, 4: { hole: 6.0, depth: 6.5 }, 5: { hole: 7.0, depth: 7.5 } };
    const SHRINK = { PLA: 0.004, PETG: 0.006, ABS: 0.007, ASA: 0.007, TPU: 0.012 };
    const renderInsert = () => {
      const mat = document.getElementById("tMat").value, size = +document.getElementById("tSize").value;
      const wall = +document.getElementById("tWall").value || 0, shrink = SHRINK[mat] || 0.006;
      const hole = INSERTS[size].hole * (1 - shrink);
      const ok = wall >= 2.2;
      document.getElementById("insertResult").innerHTML =
        `<b>Ø ${hole.toFixed(2)} mm</b> <span style="font-size:15px;color:var(--mut)">hole for M${size} in ${mat} — nominal Ø ${INSERTS[size].hole.toFixed(1)} mm, ${(shrink * 100).toFixed(1)}% shrinkage compensated. Depth ${INSERTS[size].depth} mm.</span><br>` +
        `Wall ${wall} mm — ${ok ? "✅ adequate (≥ 2.2 mm recommended)" : "⚠️ too thin — inserts will pull through; go ≥ 2.2 mm"}.<br>` +
        `<span style="color:var(--dim)">Print 0.1–0.2 mm undersize, press with a soldering iron at 200–220 °C. Estimate only — verify with a test coupon.</span>`;
      document.getElementById("insertTable").innerHTML =
        `<table><thead><tr><th>Insert</th><th>Nominal hole</th><th>Hole in ${mat}</th><th>Depth</th><th>Min wall</th></tr></thead><tbody>` +
        Object.entries(INSERTS).map(([s, v]) => `<tr${+s === size ? ' style="background:var(--panel2)"' : ""}><td><b>M${s}</b></td><td>Ø ${v.hole.toFixed(1)} mm</td><td>Ø ${(v.hole * (1 - shrink)).toFixed(2)} mm</td><td>${v.depth} mm</td><td>2.2 mm</td></tr>`).join("") +
        `</tbody></table>`;
    };
    t.addEventListener("input", renderInsert); t.addEventListener("change", renderInsert); renderInsert();
  }
  // Tool 2: filament picker — weighted scoring across six materials.
  const f = document.getElementById("filCalc");
  if (f) {
    const MATS = [
      { n: "PLA", env: { indoor: 5, outdoor: 1, heat: 0 }, load: { light: 5, mechanical: 2, structural: 1 }, prec: { standard: 5, tight: 5 }, flex: { rigid: 5, flexible: 1 }, budget: { any: 5, cheapest: 5 }, why: "Tightest tolerances, easiest finish — but softens near 60 °C and creeps outdoors.", set: "200–220 °C nozzle · 50–60 °C bed" },
      { n: "PETG", env: { indoor: 5, outdoor: 3, heat: 3 }, load: { light: 5, mechanical: 5, structural: 3 }, prec: { standard: 5, tight: 4 }, flex: { rigid: 5, flexible: 2 }, budget: { any: 5, cheapest: 4 }, why: "Tough, impact-resistant, good layer adhesion — the workhorse for moving parts.", set: "235–250 °C nozzle · 70–85 °C bed" },
      { n: "ABS", env: { indoor: 5, outdoor: 3, heat: 4 }, load: { light: 5, mechanical: 4, structural: 4 }, prec: { standard: 5, tight: 3 }, flex: { rigid: 5, flexible: 1 }, budget: { any: 5, cheapest: 4 }, why: "Heat-resistant and strong, but warps without an enclosure.", set: "240–260 °C nozzle · 90–110 °C bed" },
      { n: "ASA", env: { indoor: 4, outdoor: 5, heat: 5 }, load: { light: 5, mechanical: 4, structural: 4 }, prec: { standard: 5, tight: 3 }, flex: { rigid: 5, flexible: 1 }, budget: { any: 5, cheapest: 3 }, why: "UV-stable and heat-resistant — the outdoor answer, ABS toughness without the yellowing.", set: "250–270 °C nozzle · 100–110 °C bed" },
      { n: "TPU 95A", env: { indoor: 4, outdoor: 3, heat: 2 }, load: { light: 5, mechanical: 5, structural: 2 }, prec: { standard: 4, tight: 2 }, flex: { rigid: 1, flexible: 5 }, budget: { any: 5, cheapest: 3 }, why: "Flexible gaskets, mounts and grips. Print slow (15–25 mm/s) at 100% infill.", set: "220–240 °C nozzle · 40–60 °C bed" },
      { n: "Nylon (PA)", env: { indoor: 5, outdoor: 4, heat: 5 }, load: { light: 5, mechanical: 5, structural: 5 }, prec: { standard: 5, tight: 3 }, flex: { rigid: 5, flexible: 2 }, budget: { any: 5, cheapest: 1 }, why: "The strongest printed option for load-bearing parts — needs dry filament and a heated chamber.", set: "260–290 °C nozzle · 80–110 °C bed" },
    ];
    const renderFil = () => {
      const v = id => document.getElementById(id).value;
      const scored = MATS.map(m => ({ ...m, score: 2 * m.env[v("fEnv")] + 2 * m.load[v("fLoad")] + m.prec[v("fPrec")] + 2 * m.flex[v("fFlex")] + m.budget[v("fBudget")] }))
        .sort((a, b) => b.score - a.score);
      const top = scored[0];
      document.getElementById("filResult").innerHTML =
        `<b>${top.n}</b> <span style="font-size:15px;color:var(--mut)">— ${top.score}/40. ${top.why}</span>` +
        `<table style="margin-top:14px"><thead><tr><th>#</th><th>Material</th><th>Score</th><th style="width:32%"></th><th>Print settings</th></tr></thead><tbody>` +
        scored.map((m, i) => `<tr${i === 0 ? ' style="background:var(--panel2)"' : ""}><td>${i + 1}</td><td><b>${m.n}</b>${i === 0 ? ' <span class="pill">pick</span>' : ""}${i === scored.length - 1 ? ' <span class="pill">avoid</span>' : ""}</td><td><b>${m.score}</b><span class="dim">/40</span></td><td><span class="scorebar"><span style="width:${m.score / 40 * 100}%"></span></span></td><td class="mut">${m.set}</td></tr>`).join("") +
        `</tbody></table><p style="color:var(--dim)">Environment, load and flexibility weigh double. Scores are typical values for guidance, not lab data — always print a calibration cube first.</p>`;
    };
    f.addEventListener("input", renderFil); f.addEventListener("change", renderFil); renderFil();
  }
  // Tool 3: multi-fab quote comparator — quantity-aware estimates, formulas disclosed.
  const m = document.getElementById("fabCalc");
  if (m) {
    const RATES = { PLA: [0.9, 22], PETG: [1.1, 26], ABS: [1.0, 24], ASA: [1.4, 30], Nylon: [2.2, 55], "Metal (SLM)": [18, 240] };
    const VENDORS = [
      ["Local FDM print shop", 0.9, 6, "1–3 days", "Best for 1–5 pieces"],
      ["Slant 3D (MCP quote)", 1.15, 9, "3–7 days", "Automated quote, multi-material"],
      ["JLCPCB 3D (LCSC)", 0.8, 12, "7–14 days", "Cheapest at volume ≥ 10"],
      ["PCBWay 3D", 0.85, 11, "7–12 days", "Good balance of price and speed"],
    ];
    const renderFab = () => {
      const qty = Math.max(1, +document.getElementById("fabQty").value || 1);
      const layers = Math.max(1, +document.getElementById("fabLayers").value || 1);
      const weight = Math.max(1, +document.getElementById("fabWeight").value || 1);
      const mat = document.getElementById("fabMat").value, [layerRate, kgRate] = RATES[mat] || RATES.PETG;
      const vol = 0.55 + 0.45 / Math.sqrt(qty);
      const rows = VENDORS.map(([name, mult, fee, lead, note]) => {
        const total = qty * (layerRate * layers + (weight / 1000) * kgRate) * mult * vol + fee;
        return { name, lead, note, total, perUnit: total / qty };
      }).sort((a, b) => a.total - b.total);
      const max = rows[rows.length - 1].total, best = rows[0];
      document.getElementById("fabResult").innerHTML =
        `<p class="mono" style="margin-bottom:14px">ESTIMATE · ${qty} × ${mat} · ${layers} layers · ${weight} g — not a live quote.</p>` +
        rows.map((r, i) => `<div style="margin:12px 0"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:baseline"><b style="min-width:210px">${i + 1}. ${r.name}${i === 0 ? ' <span class="pill">cheapest</span>' : ""}</b><b style="color:var(--amber)">$${r.total.toFixed(2)}</b><span class="mut">$${r.perUnit.toFixed(2)} each · ${r.lead} · ${r.note}</span></div><span class="scorebar"><span style="width:${r.total / max * 100}%"></span></span></div>`).join("") +
        `<p style="color:var(--dim)">${best.name} saves $${(max - best.total).toFixed(2)} against the most expensive option on this job. Indicative rates only — verify at the fab and pass the fab gate before ordering.</p>`;
    };
    m.addEventListener("input", renderFab); m.addEventListener("change", renderFab); renderFab();
  }
  // Glossary hub: search + group filter.
  const gq = document.getElementById("glossQ");
  if (gq) {
    const cards = [...document.querySelectorAll("#glossGrid .card")];
    const applyG = () => {
      const q = gq.value.toLowerCase(), grp = document.querySelector('[data-ggroup].on')?.dataset.ggroup || "";
      let n = 0;
      cards.forEach(c => { const show = (!q || c.dataset.search.includes(q)) && (!grp || c.dataset.ggroup === grp); c.style.display = show ? "" : "none"; if (show) n++; });
      document.getElementById("glossCount").textContent = n + (n === 1 ? " term" : " terms");
      document.getElementById("glossEmpty").style.display = n ? "none" : "";
    };
    gq.addEventListener("input", applyG);
    document.querySelectorAll("[data-ggroup]").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("[data-ggroup]").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); applyG();
    }));
  }
});
