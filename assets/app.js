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
  // Tool 1: tolerance / heat-set insert
  const t = document.getElementById("insertCalc");
  if (t) t.addEventListener("submit", e => {
    e.preventDefault();
    const mat = document.getElementById("tMat").value, size = +document.getElementById("tSize").value, wall = +document.getElementById("tWall").value;
    const shrink = { PLA: 0.004, PETG: 0.006, ABS: 0.007, ASA: 0.007, TPU: 0.012 }[mat] || 0.006;
    const nominal = { 2: 4.0, 3: 5.0, 4: 6.0, 5: 7.0 }[size];
    const hole = +(nominal * (1 - shrink)).toFixed(2);
    const ok = wall >= 2.2;
    document.getElementById("insertResult").innerHTML =
      `<b>Ø ${hole} mm hole</b> for M${size} in ${mat} (shrinkage ${shrink * 100}% compensated).<br>` +
      `Wall ${wall} mm — ${ok ? "✅ adequate (≥ 2.2 mm recommended)" : "⚠️ too thin — inserts will pull through; go ≥ 2.2 mm"}.<br>` +
      `<span style="color:var(--dim)">Print the hole 0.1–0.2 mm undersize, press with a soldering iron at 200–220 °C. Estimate only — verify with a test coupon.</span>`;
  });
  // Tool 2: filament picker
  const f = document.getElementById("filCalc");
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    const use = document.getElementById("fUse").value, out = document.getElementById("filResult");
    const pick = {
      outdoor: ["ASA", "UV-stable, heat-resistant, layer adhesion strong. Avoid PLA outdoors — it creeps and yellows."],
      mechanical: ["PETG", "Tough and impact-resistant for moving parts. Anneal for strength-critical gears."],
      precision: ["PLA", "Tightest tolerances and easiest finish. Keep indoors — softens near 60 °C."],
      flexible: ["TPU 95A", "Flexible gaskets, mounts and grips. Print slow (15–25 mm/s) and 100% infill."],
      budget: ["PLA", "Cheapest and most forgiving. Upgrade to PETG the moment parts carry load."],
    }[use] || ["PLA", ""];
    out.innerHTML = `<b>${pick[0]}</b><p>${pick[1]}</p><p style="color:var(--dim)">First layer 60 °C bed for PLA/PETG, 100–110 °C for ASA, 40–60 °C for TPU. Always print a calibration cube first.</p>`;
  });
  // Tool 3: multi-fab quote comparator (transparent estimates, not live quotes)
  const m = document.getElementById("fabCalc");
  if (m) m.addEventListener("submit", e => {
    e.preventDefault();
    const qty = +document.getElementById("fabQty").value, layers = +document.getElementById("fabLayers").value, mat = document.getElementById("fabMat").value;
    const rate = { PLA: 0.9, PETG: 1.1, ABS: 1.0, ASA: 1.4, Nylon: 2.2, "Metal (SLM)": 18 }[mat] || 1.1;
    const rows = [
      ["Local FDM print shop", (rate * layers * 0.9 + 6).toFixed(2), "1–3 days", "Best for 1–5 pieces"],
      ["Slant 3D (MCP quote)", (rate * layers * 1.15 + 9).toFixed(2), "3–7 days", "Automated quote, multi-material"],
      ["JLCPCB 3D (LCSC)", (rate * layers * 0.8 + 12).toFixed(2), "7–14 days", "Cheapest at volume ≥ 10"],
      ["PCBWay 3D", (rate * layers * 0.85 + 11).toFixed(2), "7–12 days", "Good balance of price and speed"],
    ];
    document.getElementById("fabResult").innerHTML =
      `<p class="mono" style="margin-bottom:10px">ESTIMATE · ${qty} × ${mat} · ${layers} layers — not a live quote. Verify at the fab before ordering.</p>` +
      rows.map(r => `<p style="display:flex;gap:10px;flex-wrap:wrap"><b style="min-width:220px">${r[0]}</b><b style="color:var(--amber)">$${r[1]}</b><span class="mut">${r[2]} · ${r[3]}</span></p>`).join("") +
      `<p style="color:var(--dim)">ShipAtoms publishes estimates only. Live Slant 3D quoting via MCP is on the roadmap; fab-gate approval is still required before ordering.</p>`;
  });
});
