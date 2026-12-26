#!/usr/bin/env python3
"""ShipAtoms static-site generator (stdlib only). Output: dist/ — indexable HTML, sitemap, llms.txt."""
import html, json, os, shutil
from data import CATEGORIES, DATASET, GLOSSARY, GLOSSARY_EXTRA, FAQS
try:
    from data import PROJECTS as _SEED_PROJECTS
except ImportError:
    _SEED_PROJECTS = []

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")
BASE = "https://shipatoms.com"
esc = html.escape

def load_projects():
    """Prefer the full 224-record dataset; fall back to the top-30 seed in data.py."""
    full = os.path.join(ROOT, "esp32-projects-full.json")
    if os.path.exists(full):
        with open(full, encoding="utf-8") as f:
            recs = sorted(json.load(f), key=lambda r: -r["stars"])
        out = []
        for r in recs:
            out.append((r["name"], r["slug"], r["repo"], r["url"], r["stars"],
                        r["category_slug"], r["category"], r["product_type_label"],
                        r["chips"], r["hardware_type"], r["license"], r["pushed"],
                        r.get("summary") or None, r))
        return out
    return [(t + (None,)) if len(t) == 13 else t for t in _SEED_PROJECTS]

PROJECTS = load_projects()

def url(path):  # path like "projects/ruvnet--ruview" -> "/projects/ruvnet--ruview/"
    return "/" + path.strip("/") + "/" if path.strip("/") else "/"

def asset_version():
    import hashlib
    h = hashlib.sha256()
    for f in ("style.css", "app.js", "hero.js"):
        h.update(open(os.path.join(ROOT, "assets", f), "rb").read())
    return h.hexdigest()[:10]

def page(title, desc, body, path="", jsonld=None, extra_head=""):
    v = asset_version()
    ld = ""
    if jsonld:
        ld = '<script type="application/ld+json">' + json.dumps(jsonld, indent=1) + '</script>'
    return f"""<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{BASE}{url(path)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="ShipAtoms">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{BASE}{url(path)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}"><meta name="twitter:description" content="{esc(desc)}">
<link rel="stylesheet" href="/assets/style.css?v={v}"><script>window.__SA_V="{v}"</script>{ld}{extra_head}
</head><body>
<div class="announce">Build Recipes + the monthly Prompt-to-Physical Benchmark — <a href="/benchmarks/">see the method</a></div>
<header class="site"><div class="wrap nav">
<a class="logo" href="/">SHIP<b>ATOMS</b>.</a>
<ul class="navlinks dim-siblings" id="navlinks">
<li><a href="/library/">Library ▾</a><div class="mega">
<div class="feat"><b>224 projects</b><span>581,488 combined stars · dataset {DATASET['updated']} · every row a crawlable page</span></div>
<a href="/library/"><b>ESP32 Library</b><span>224 projects, indexed and searchable</span></a>
<a href="/recipes/"><b>Build Recipes</b><span>Weekend builds with verified cost &amp; time</span></a>
<a href="/benchmarks/"><b>Prompt-to-Physical</b><span>AI CAD tools, printed and scored monthly</span></a>
<a href="/glossary/"><b>Glossary</b><span>Vibe manufacturing, defined</span></a></div></li>
<li><a href="/tools/">Tools ▾</a><div class="mega">
<a href="/tools/tolerance-insert/"><b>Tolerance &amp; Insert Calculator</b><span>Heat-set inserts, sized by material</span></a>
<a href="/tools/filament-picker/"><b>Filament / Material Picker</b><span>Pick by job, not by habit</span></a>
<a href="/tools/fab-quotes/"><b>Multi-Fab Quote Comparator</b><span>Compare print &amp; fab estimates</span></a>
<a href="/tools/"><b>All tools</b><span>Free, no account, runs in your browser</span></a></div></li>
<li><a href="/benchmarks/">Benchmarks</a></li>
<li><a href="/method/">Method</a></li>
<li><a href="/faq/">FAQ</a></li>
</ul>
<div class="navright">
<span class="statusdot"><i></i> 224 projects · Dec 25</span>
<button class="searchbtn" onclick="openSearch()">⌕ <span class="search-label">Search</span> <kbd>⌘K</kbd></button>
<a class="btn primary small" href="/submit/">Submit a build</a>
<button class="hamb" id="hamb" aria-label="Menu">☰</button>
</div></div></header>
<main>{body}</main>
<footer class="site"><div class="wrap"><div class="footgrid">
<div><a class="logo" href="/">SHIP<b>ATOMS</b>.</a><p class="mut" style="max-width:320px;font-size:14px">The resource library for vibe manufacturing — recipes, benchmarks and tools that take an idea to an assembled board in a box, with receipts.</p></div>
<div><h4>Library</h4><ul><li><a href="/library/">ESP32 Library</a></li><li><a href="/recipes/">Build Recipes</a></li><li><a href="/glossary/">Glossary</a></li></ul></div>
<div><h4>Tools</h4><ul><li><a href="/tools/tolerance-insert/">Insert Calculator</a></li><li><a href="/tools/filament-picker/">Filament Picker</a></li><li><a href="/tools/fab-quotes/">Fab Quotes</a></li></ul></div>
<div><h4>ShipAtoms</h4><ul><li><a href="/method/">Method</a></li><li><a href="/benchmarks/">Benchmarks</a></li><li><a href="/faq/">FAQ</a></li><li><a href="/submit/">Submit a build</a></li></ul></div>
</div><p class="dim mono" style="font-size:12px;margin-top:34px">© 2026 ShipAtoms · Dataset updated {DATASET['updated']} · Stars/licenses as recorded in the source dataset, not re-verified on GitHub. · <a href="/llms.txt" style="color:var(--dim)">llms.txt</a> · <a href="/sitemap.xml" style="color:var(--dim)">sitemap</a></p>
</div></footer>
<div class="overlay" id="searchOverlay"><div class="dialog"><input id="searchInput" type="search" placeholder="Search projects, recipes, tools, glossary…" aria-label="Site search"><div class="results" id="searchResults"></div></div></div>
<script src="/assets/app.js?v={v}" defer></script>
</body></html>"""

def write(rel, content):
    p = os.path.join(DIST, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f: f.write(content)

def card_proj(p):
    return (f'<a class="card" href="{url("projects/"+p[1])}"><span class="tag">{esc(p[7])}</span>'
            f'<h3>{esc(p[0])}</h3><p class="mono" style="font-size:12.5px">{esc(p[2])}</p>'
            f'<p>{esc(p[12]) if len(p) > 12 else esc(p[6])}</p>'
            f'<div class="meta"><span>★ {p[4]:,}</span><span>{esc(", ".join(p[8]))}</span><span>{esc(p[9])}</span><span>{esc(p[10])}</span></div></a>')

def main():
    if os.path.exists(DIST): shutil.rmtree(DIST)
    os.makedirs(DIST)
    shutil.copy(os.path.join(ROOT, "assets/style.css"), os.path.join(DIST, "assets/style.css")) if False else None
    os.makedirs(os.path.join(DIST, "assets"), exist_ok=True)
    for f in ("style.css", "app.js", "hero.js"):
        shutil.copy(os.path.join(ROOT, "assets", f), os.path.join(DIST, "assets", f))

    search_index = []
    urls = []

    # ---------- HOME ----------
    top12 = "".join(card_proj(p) for p in PROJECTS[:12])
    cats = "".join(f'<a class="card" href="/library/?cat={s}"><span class="tag">{n} projects</span><h3>{esc(label)}</h3><p>{n} projects · {stars:,} combined stars in the full 224-project dataset.</p></a>' for s, label, n, stars in CATEGORIES)
    body = f"""
<div class="hero"><canvas id="atomField" aria-hidden="true"></canvas><div class="wrap"><div class="hero-grid">
<div>
<div class="eyebrow">The library for vibe manufacturing</div>
<h1>Building blocks for <em>physical</em> products.</h1>
<p class="lede">Recipes, benchmarks and tools that take a plain-English idea to an assembled board in a box — printed, flashed, assembled, with the receipts to prove it.</p>
<div class="herobtns"><a class="btn primary" href="/library/">Browse the ESP32 Library</a><a class="btn ghost" href="/recipes/">See a Build Recipe</a></div>
<div class="searchbar" onclick="openSearch()"><span>⌕ Search {DATASET['total_projects']} ESP32 projects, recipes, tools and glossary…</span><kbd>⌘K</kbd></div>
</div>
<div class="terminal" id="workload" aria-label="Example build log"><div class="t-head">shipatoms build — esp32-s3 desk display · fab-gate: checks first</div>
<div id="workloadLines"><span style="color:var(--dim)">$ shipatoms build --recipe desk-display</span><br><span class="cursor"></span></div>
<p style="margin-top:12px;font-size:12px;color:var(--dim)">Example log. Real builds publish verified cost, measured time and failure photos.</p></div>
</div>
<div class="stats">
<div class="stat"><b data-count="{DATASET['total_projects']}">0</b><span>ESP32 projects indexed</span></div>
<div class="stat"><b data-count="{DATASET['combined_stars']}">0</b><span>Combined stars</span></div>
<div class="stat"><b data-count="3">0</b><span>Free micro-tools</span></div>
<div class="stat"><b>Monthly</b><span>Prompt-to-Physical benchmark</span></div>
</div></div></div>
<div class="marquee" aria-hidden="true"><div class="marquee-track"><span><b>224</b> ESP32 projects</span><span><b>581,488</b> combined stars</span><span><b>8</b> categories</span><span><b>3</b> free micro-tools</span><span>Monthly <b>Prompt-to-Physical</b></span><span>Build Recipes with <b>physical receipts</b></span><span><b>224</b> ESP32 projects</span><span><b>581,488</b> combined stars</span><span><b>8</b> categories</span><span><b>3</b> free micro-tools</span><span>Monthly <b>Prompt-to-Physical</b></span><span>Build Recipes with <b>physical receipts</b></span></div></div>
<section><div class="wrap"><div class="eyebrow">The pipeline · click a stage</div><h2>Prompt to physical. Every stage gated.</h2>
<div class="pipe">
<button class="on" data-pipe="1" data-title="01 · Prompt" data-detail="A plain-English brief, frozen before any tool runs. Same prompt for every AI CAD tool in the benchmark — no per-tool tuning." data-gate="Brief reviewed by a human">01<b>Prompt</b><span>brief frozen</span></button>
<button data-pipe="2" data-title="02 · CAD" data-detail="Parametric CAD generated from the brief. Parameters, not fixed geometry — hole diameter, wall, grid size adapt to your printer." data-gate="Geometric checks pass">02<b>CAD</b><span>parametric</span></button>
<button data-pipe="3" data-title="03 · Print" data-detail="3MF + print profile, tested on a named printer. Print time and filament use come from the slicer, not a guess." data-gate="Test coupon prints">03<b>Print</b><span>3MF + profile</span></button>
<button data-pipe="4" data-title="04 · Flash" data-detail="Firmware via one-click browser flasher — no installer, no toolchain. Web Serial, straight from the recipe page." data-gate="Flasher verified in browser">04<b>Flash</b><span>browser flasher</span></button>
<button data-pipe="5" data-title="05 · Assemble" data-detail="Parts list, tolerance stack-up, heat-set inserts sized by material. The build is assembled — not just rendered." data-gate="Fits in the hand">05<b>Assemble</b><span>stack-up checked</span></button>
<button data-pipe="6" data-title="06 · Receipts" data-detail="Verified cost, measured build time, photos including failed attempts. No receipts, no publication." data-gate="Receipts published">06<b>Receipts</b><span>cost + time + photos</span></button>
</div><div class="pipe-panel" id="pipePanel"><b style="font-size:17px">01 · Prompt</b><p class="mut" style="margin-top:6px">A plain-English brief, frozen before any tool runs. Same prompt for every AI CAD tool in the benchmark — no per-tool tuning.</p><p class="mono" style="font-size:12px;color:var(--amber);margin-top:10px">Gate: Brief reviewed by a human</p></div>
<div class="grid2" style="margin-top:24px">
<div><div class="eyebrow">Prompt-to-Physical · scoring rubric</div><h2 style="font-size:26px">Judged by what prints.</h2><p class="mut">First scored round not published yet. The rubric is public now, so the first results can be checked against it.</p>
<div class="rubric">
<div><span>Printability without edits</span><span class="bar"><i style="width:30%"></i></span><b>30</b></div>
<div><span>Dimensional accuracy</span><span class="bar"><i style="width:25%"></i></span><b>25</b></div>
<div><span>Assembly fit</span><span class="bar"><i style="width:20%"></i></span><b>20</b></div>
<div><span>Prompt → assembled time</span><span class="bar"><i style="width:15%"></i></span><b>15</b></div>
<div><span>Failure mode severity</span><span class="bar"><i style="width:10%"></i></span><b>10</b></div>
</div></div>
<div class="receipt-dk"><div class="mono" style="font-size:12px;color:var(--amber)">BUILD RECIPE · № 041 · FORMAT EXAMPLE</div>
<table><tr><td>3MF + print profile</td><td>included</td></tr><tr><td>Parts list</td><td>complete</td></tr><tr><td>Browser flasher</td><td>verified</td></tr><tr><td>Verified cost</td><td>$38.40</td></tr><tr><td>Measured build time</td><td>6 h 12 m</td></tr><tr><td>Failure photos</td><td>2 attempts</td></tr></table>
<p class="mut" style="font-size:13px;margin-top:12px">Format example only — no recipe is published until it has been printed and assembled. <a href="/recipes/" style="color:var(--amber)">The standard →</a></p></div>
</div></div></section>
<section><div class="wrap"><div class="eyebrow">Featured from the library</div><h2>Most-starred ESP32 builds, right now.</h2>
<p class="mut" style="max-width:680px">From the {DATASET['updated']} dataset snapshot — stars and licenses as recorded, not re-verified on GitHub. <a href="/library/" style="color:var(--amber)">See all {len(PROJECTS)} indexed projects →</a></p>
<div class="grid3">{top12}</div></div></section>
<section><div class="wrap"><div class="eyebrow">Browse by problem</div><h2>Eight categories, one searchable index.</h2>
<div class="grid3">{cats}</div></div></section>
<section><div class="wrap"><div class="eyebrow">The ShipAtoms wedge</div><h2>Three things that make a build <span class="amber">real</span>.</h2>
<div class="grid3">
<a class="card" href="/recipes/"><span class="tag">01 · Build Recipes</span><h3>One page. One weekend.</h3><p>3MF + print profile, parts lists, one-click browser flasher, verified cost and measured build time — photos including failed attempts.</p></a>
<a class="card" href="/benchmarks/"><span class="tag">02 · Prompt-to-Physical</span><h3>Printed, not just rendered.</h3><p>Every AI CAD tool gets the same prompt for 5–10 real parts. Every output is printed, assembled and scored. Failures published.</p></a>
<a class="card" href="/tools/"><span class="tag">03 · Free micro-tools</span><h3>Answers in seconds.</h3><p>Tolerance &amp; heat-set insert calculator, filament picker, and a multi-fab quote comparator. No account, no tracking.</p></a>
</div></div></section>
<section><div class="wrap"><div class="eyebrow">What counts as vibe manufacturing?</div><h2>Defined, not vibes.</h2>
<p class="prose" style="color:#d8d9d2">Vibe manufacturing is building physical products from a plain-English idea with AI agents and code-first tools — design turned into code, factories turned into APIs, smart got cheap, every home got a factory. The catch, and the whole point: <b>deterministic geometric, ERC, DRC and physics checks are mandatory</b>, and ordering is the least automated step. A render is not a result.</p>
<div class="callout"><p><b>The ShipAtoms rule:</b> physical receipts are the differentiator. If it hasn't been printed, flashed and assembled, it isn't published as done.</p></div>
<a class="btn ghost" href="/method/">Read the method →</a></div></section>
<section><div class="wrap"><div class="eyebrow">Glossary</div><h2>Start here if the jargon is new.</h2>
<div class="grid3">{''.join(f'<a class="card" href="{url("glossary/"+s)}"><span class="tag">Glossary</span><h3>{esc(t)}</h3><p>{esc(d[:150])}…</p></a>' for s, t, d in GLOSSARY[:6])}</div>
<p style="margin-top:18px"><a href="/glossary/" style="color:var(--amber)">All {len(GLOSSARY)} definitions →</a></p></div></section>
"""
    write("index.html", page("ShipAtoms — The Library for Vibe Manufacturing", "Recipes, benchmarks and tools that take a plain-English idea to an assembled board in a box. Searchable ESP32 library, Build Recipes, Prompt-to-Physical benchmark.", body, "",
        {"@context": "https://schema.org", "@type": "WebSite", "name": "ShipAtoms", "url": BASE + "/", "description": "The resource library for vibe manufacturing."},
        extra_head=f'<script src="/assets/hero.js?v={asset_version()}" defer></script>'))
    urls.append("/"); search_index.append({"title": "ShipAtoms — Home", "kind": "home", "url": "/", "kw": "vibe manufacturing recipes benchmark esp32"})

    # ---------- LIBRARY ----------
    from datetime import date as _date
    _base = _date.fromisoformat(DATASET["updated"])
    def _fresh(pushed):
        try: days = (_base - _date.fromisoformat(pushed)).days
        except ValueError: return ("", "")
        return (("hot", "Fresh") if days <= 7 else ("warm", "Active") if days <= 90 else ("cold", "Dormant"), f"{days}d ago")
    def _row(i, p):
        rec = p[13] if len(p) > 13 and isinstance(p[13], dict) else {}
        fc, rel = _fresh(p[11])
        badges = (('<span class="hw-badge">PCB</span>' if rec.get("has_pcb") else "") + ('<span class="hw-badge">CAD</span>' if rec.get("has_cad") else "") + ('<span class="hw-badge">KiCad</span>' if rec.get("has_kicad") else ""))
        return (f'<tr data-cat="{esc(p[5])}" data-chips="{esc(" ".join(p[8]))}" data-license="{esc(p[10])}" data-hw="{esc(p[9])}" '
                f'data-stars="{p[4]}" data-pushed="{esc(p[11])}" data-new="{1 if rec.get("is_new") else 0}" data-pcb="{1 if rec.get("has_pcb") else 0}" data-cad="{1 if rec.get("has_cad") else 0}" data-kicad="{1 if rec.get("has_kicad") else 0}" '
                f'data-summary="{esc(p[12] or "")}" data-search="{esc((p[0]+" "+p[2]+" "+p[6]+" "+p[7]+" "+" ".join(p[8])+" "+p[9]+" "+p[10]).lower())}">'
                f'<td><span class="dim mono" style="font-size:12px">#{i+1}</span> <a href="{url("projects/"+p[1])}">{esc(p[0])}</a><br><span class="dim mono" style="font-size:12px">{esc(p[2])}</span></td>'
                f'<td>★ {p[4]:,}<br><span class="dim mono" style="font-size:11px">{esc(rec.get("star_tier",""))}</span></td>'
                f'<td>{esc(p[7])}</td><td>{esc(", ".join(p[8]))}</td><td>{esc(p[9])}{badges}</td><td>{esc(p[10])}</td>'
                f'<td>{esc(p[11])}<br><span class="fresh {fc}">{rel}</span></td></tr>')
    rows = "".join(_row(i, p) for i, p in enumerate(PROJECTS))
    cat_opts = "".join(f'<option value="{s}">{esc(l)} ({n})</option>' for s, l, n, _ in CATEGORIES)
    cat_chips = '<button class="chip-btn on" data-cat-chip="">All 224</button>' + "".join(f'<button class="chip-btn" data-cat-chip="{s}">{esc(l.split(",")[0])} · {n}</button>' for s, l, n, _ in CATEGORIES)
    hw_opts = "".join(f'<option>{esc(h)}</option>' for h in sorted({p[9] for p in PROJECTS}))
    lic_opts = "".join(f'<option>{esc(l)}</option>' for l in sorted({p[10] for p in PROJECTS}))
    n_pcb = sum(1 for p in PROJECTS if len(p) > 13 and isinstance(p[13], dict) and p[13].get("has_pcb"))
    n_cad = sum(1 for p in PROJECTS if len(p) > 13 and isinstance(p[13], dict) and p[13].get("has_cad"))
    n_kicad = sum(1 for p in PROJECTS if len(p) > 13 and isinstance(p[13], dict) and p[13].get("has_kicad"))
    n_new = sum(1 for p in PROJECTS if len(p) > 13 and isinstance(p[13], dict) and p[13].get("is_new"))
    top6 = "".join(card_proj(p) for p in PROJECTS[:6])
    newest6 = "".join(card_proj(p) for p in sorted(PROJECTS, key=lambda q: q[11], reverse=True)[:6])
    body = f"""
<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Library</div>
<div class="eyebrow">ESP32 Library · dataset {DATASET['updated']}</div>
<h2 style="font-size:clamp(34px,5vw,52px)">All {DATASET['total_projects']} indexed projects.</h2>
<p class="mut" style="max-width:700px">The complete 224-project dataset ({DATASET['combined_stars']:,} combined stars), updated {DATASET['updated']}. Every row links to its own page with the recorded facts. Stars, licenses and push dates are as recorded in the source dataset, not re-verified on GitHub.</p>
<div class="libstats"><span><b>{DATASET['total_projects']}</b> projects</span><span><b>{DATASET['combined_stars']:,}</b> combined stars</span><span><b>{n_new}</b> new in dataset</span><span><b>{n_pcb}</b> custom PCB</span><span><b>{n_cad}</b> with CAD</span><span><b>{n_kicad}</b> with KiCad</span><span><b>8</b> categories</span></div>
<h3 style="margin-top:32px;font-size:20px">Most starred</h3><div class="grid3">{top6}</div>
<h3 style="margin-top:32px;font-size:20px">Recently pushed</h3><div class="grid3">{newest6}</div>
<div class="libdeck" id="libDeck">
<div class="row1"><input id="libQ" type="search" placeholder="Filter by name, repo, category, license…" aria-label="Filter projects">
<select id="libCat" aria-label="Category"><option value="">All categories</option>{cat_opts}</select>
<select id="libChip" aria-label="Chip"><option value="">All chips</option><option>ESP32</option><option>ESP32-S3</option><option>ESP32-S2</option><option>ESP32-C3</option><option>ESP32-C6</option><option>ESP32-P4</option></select>
<select id="libHw" aria-label="Hardware"><option value="">All hardware</option>{hw_opts}</select>
<select id="libLic" aria-label="License"><option value="">All licenses</option>{lic_opts}</select>
<select id="libSort" aria-label="Sort"><option value="stars">Sort: Most starred</option><option value="newest">Sort: Recently pushed</option><option value="oldest">Sort: Oldest push</option><option value="name">Sort: Name A–Z</option></select>
<span class="viewtoggle"><button id="viewTable" class="on">Table</button><button id="viewGrid">Cards</button></span></div>
<div class="chips-row">{cat_chips}</div>
<div class="toggles">
<label><input type="checkbox" id="onlyNew"> New in dataset</label>
<label><input type="checkbox" id="onlyPcb"> Has custom PCB</label>
<label><input type="checkbox" id="onlyCad"> Has CAD</label>
<label><input type="checkbox" id="onlyKicad"> Has KiCad</label>
<span style="margin-left:auto"><span class="libcount" id="libCount">224</span> <span class="dim">showing</span></span></div>
</div>
<div id="libTableWrap" style="overflow-x:auto"><table id="libTable"><thead><tr><th>Project</th><th>Stars</th><th>Product type</th><th>Chips</th><th>Hardware</th><th>License</th><th>Last push</th></tr></thead><tbody>{rows}</tbody></table></div>
<div id="libGrid" class="grid3"></div>
<p class="dim" style="font-size:13px;margin-top:14px">Note: ESP32Marauder is filed under AI Agents &amp; Voice in the source dataset (likely a miscategorisation); its recorded value is shown unchanged.</p>
</div></section>"""
    write("library/index.html", page("ESP32 Library — All 224 Indexed Projects | ShipAtoms", "Searchable ESP32 project library: all 224 indexed projects with category, chip, hardware, license, PCB/CAD/KiCad and freshness filters, sorted by stars or recency.", body, "library"))
    urls.append("/library/"); search_index.append({"title": "ESP32 Library", "kind": "library", "url": "/library/", "kw": "esp32 projects index search"})

    # ---------- PROJECT PAGES ----------
    from datetime import date as _date2
    _base2 = _date2.fromisoformat(DATASET["updated"])
    _hw_blurb = {
        "Dev Board / Firmware": "Firmware that runs on an off-the-shelf dev board. No custom hardware — clone, flash, go.",
        "Dev Board + 3D CAD": "Dev-board firmware plus 3D-printable enclosures or mounts in the repo.",
        "Custom PCB": "Ships its own PCB. Check the KiCad flag below before ordering a board.",
        "Custom PCB + CAD": "Custom PCB plus CAD for the enclosure. The closest thing here to a finished product.",
    }
    for _idx, p in enumerate(PROJECTS):
        rec = p[13] if len(p) > 13 and isinstance(p[13], dict) else {}
        rank = _idx + 1
        cat_members = [q for q in PROJECTS if q[5] == p[5]]
        cat_rank = cat_members.index(p) + 1 if p in cat_members else "—"
        try: _days = (_base2 - _date2.fromisoformat(p[11])).days
        except ValueError: _days = None
        _rel = f"{_days}d ago" if _days is not None else ""
        _share = f"{p[4] / DATASET['combined_stars'] * 100:.2f}% of dataset stars" if DATASET.get("combined_stars") else ""
        extra = []
        if rec:
            extra = [("Star tier", rec.get("star_tier", "—")), ("New in dataset", "Yes" if rec.get("is_new") else "No")]
        facts = "".join(f'<div class="fact"><span>{k}</span><b>{esc(str(v))}</b></div>' for k, v in
                        [("Category", p[6]), ("Product type", p[7]), ("License", p[10]), ("Repo", p[2])] + extra)
        deliverable = "".join(f'<div class="fact"><span>{k}</span><b class="{"yes" if v else "no"}">{ "✓ Yes" if v else "— No"}</b></div>'
                              for k, v in [("Custom PCB", bool(rec.get("has_pcb"))), ("CAD files", bool(rec.get("has_cad"))), ("KiCad", bool(rec.get("has_kicad")))])
        caps = ""
        if rec.get("capabilities"):
            caps = '<p style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap">' + "".join(f'<span class="pill">{esc(c.replace("cap-", "").replace("-", " "))}</span>' for c in rec["capabilities"]) + "</p>"
        related = [q for q in cat_members if q[1] != p[1]][:6]
        related_html = ""
        if related:
            related_html = '<h3 style="margin-top:34px;font-size:22px">More in ' + esc(p[7]) + f' <span class="dim mono" style="font-size:12px">· #{cat_rank} of {len(cat_members)} by stars</span></h3><div class="grid3">' + "".join(card_proj(q) for q in related) + "</div>"
        prev_p = PROJECTS[_idx - 1] if _idx > 0 else None
        next_p = PROJECTS[_idx + 1] if _idx + 1 < len(PROJECTS) else None
        pn = ""
        if prev_p or next_p:
            pn = '<div class="prevnext">' + (
                f'<a href="{url("projects/"+prev_p[1])}"><span>← # {rank-1} · more starred</span><b>{esc(prev_p[0])}</b></a>' if prev_p else '<a href="/library/"><span>← Library</span><b>All 224 projects</b></a>') + (
                f'<a href="{url("projects/"+next_p[1])}" style="text-align:right"><span># {rank+1} · next →</span><b>{esc(next_p[0])}</b></a>' if next_p else '<a href="/library/"><span>Library →</span><b>All 224 projects</b></a>') + '</div>'
        body = f"""
<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / <a href="/library/">Library</a> / <a href="/library/?cat={esc(p[5])}">{esc(p[6])}</a> / {esc(p[0])}</div>
<div class="rankbar"><span><b>#{rank}</b> of {len(PROJECTS)} by stars</span><span>Star tier <b>{esc(rec.get("star_tier","—"))}</b></span><span>#{cat_rank} in category</span>{'<span><b>NEW</b> in dataset</span>' if rec.get("is_new") else ''}<span>{esc(_share)}</span></div>
<h2 style="font-size:clamp(38px,5.5vw,60px);letter-spacing:-.04em">{esc(p[0])}</h2>
<p class="mono" style="color:var(--dim);font-size:14px">{esc(p[2])}</p>
<p class="mut" style="max-width:720px;font-size:17px">{esc(p[12]) if p[12] else f"A {esc(p[7].lower())} project in the ShipAtoms ESP32 Library, indexed from the {DATASET['updated']} dataset snapshot."}</p>
<p style="margin-top:18px"><a class="btn primary" href="{esc(p[3])}" rel="noopener">View on GitHub →</a> <button class="btn ghost" onclick="navigator.clipboard&&navigator.clipboard.writeText(location.href);this.textContent='Link copied ✓'">Copy link</button> <a class="btn ghost" href="/library/">← Back to library</a></p>
<div class="kpis">
<div class="kpi"><span>Stars (as recorded)</span><b data-count="{p[4]}">0</b><small>{esc(rec.get("star_tier",""))} tier · dataset {DATASET['updated']}</small></div>
<div class="kpi"><span>Last push</span><b style="font-size:20px;padding-top:6px">{esc(p[11])}</b><small>{esc(_rel)} · as recorded</small></div>
<div class="kpi"><span>Chips</span><b style="font-size:20px;padding-top:6px">{esc(", ".join(p[8]))}</b><small>Hardware target</small></div>
<div class="kpi"><span>Hardware</span><b style="font-size:20px;padding-top:6px">{esc(p[9])}</b><small>Deliverable type</small></div>
</div>
<h3 style="font-size:20px">Deliverable</h3>
<p class="prose" style="color:#d8d9d2">{esc(_hw_blurb.get(p[9], "Hardware deliverable as recorded in the dataset."))}</p>
<div class="factgrid">{deliverable}{facts}</div>{caps}
<div class="callout"><p><b>Provenance.</b> Record <span class="mono">{esc(p[1])}</span> from <span class="mono">{DATASET['source']}</span>. Stars, license and push date are shown as recorded and have not been re-verified on GitHub. “Unknown” and “Custom/Other” licenses are literal dataset values — do not treat those entries as open source without checking the repo.</p></div>
<h3 style="font-size:20px">Turn this into a Build Recipe</h3><p class="prose" style="color:#d8d9d2">A published recipe needs a 3MF, parts list, browser flasher, verified cost and measured build time, and print photos including failures. Submit a verified build via the <a href="/submit/" style="color:var(--amber)">submit page</a>.</p>
{related_html}
{pn}
</div></section>"""
        write(f"projects/{p[1]}/index.html", page(f"{p[0]} — {p[2]} | ShipAtoms ESP32 Library", f"{p[0]} ({p[2]}): ★{p[4]:,} as recorded, {', '.join(p[8])}, {p[9]}, {p[10]}. Indexed in the ShipAtoms ESP32 Library.", body, f"projects/{p[1]}",
            {"@context": "https://schema.org", "@type": "SoftwareSourceCode", "name": p[0], "description": p[12] or "", "codeRepository": p[3], "license": p[10], "dateModified": p[11], "keywords": [p[7], *p[8]]}))
        urls.append(url(f"projects/{p[1]}")); search_index.append({"title": p[0], "kind": "ESP32 project", "url": url(f"projects/{p[1]}"), "kw": f"{p[2]} {p[6]} {p[7]} {' '.join(p[8])} {p[9]}"})

    # ---------- RECIPES ----------
    body = """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Build Recipes</div>
<div class="eyebrow">The ShipAtoms standard</div><h2>One page per build. One weekend.</h2>
<p class="mut" style="max-width:720px">A Build Recipe is publishable only when it carries everything a hobbyist needs to finish it in a weekend — and evidence it was actually finished. No renders-only posts.</p>
<div class="grid3">
<div class="card"><span class="tag">Required</span><h3>Print file &amp; profile</h3><p>3MF as the default download (units, colours and settings preserved), plus the print profile used. Tag every recipe with the printers it was tested on.</p></div>
<div class="card"><span class="tag">Required</span><h3>Parts, flasher, receipts</h3><p>Hardware and electronics parts lists, a one-click browser flasher, verified total cost and measured build time.</p></div>
<div class="card"><span class="tag">Required</span><h3>Photos — including failures</h3><p>Assembled photos and the failed attempts. The failures are what make the success believable.</p></div>
</div>
<h3 style="margin-top:36px;font-size:22px">Recipe candidates from the library</h3>
<p class="mut">These are indexed projects that fit the recipe format. They are <b>not</b> published recipes yet — each needs print verification before it carries a Build Recipe badge.</p>
<div class="grid3">"""
    for p in [x for x in PROJECTS if x[0] in ("smartknob", "WLED", "ESP32-Cheap-Yellow-Display")]:
        body += card_proj(p)
    body += """</div><p style="margin-top:26px"><a class="btn primary" href="/submit/">Submit a verified build →</a> <a class="btn ghost" href="/tools/tolerance-insert/">Size a heat-set insert</a></p>
</div></section>"""
    write("recipes/index.html", page("Build Recipes — One Weekend, Verified | ShipAtoms", "The ShipAtoms Build Recipe standard: 3MF, parts lists, browser flasher, verified cost and build time, photos including failures.", body, "recipes"))
    urls.append("/recipes/"); search_index.append({"title": "Build Recipes", "kind": "recipes", "url": "/recipes/", "kw": "build recipe weekend 3mf flasher"})

    # ---------- BENCHMARKS ----------
    body = """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Benchmarks</div>
<div class="eyebrow">Monthly · Prompt-to-Physical</div><h2>AI CAD tools, judged by what prints.</h2>
<p class="mut" style="max-width:720px">Give every AI CAD tool the same prompt for 5–10 real parts. Print and assemble every output. Score and publish the results — including failures. Physical receipts are the differentiator: most AI-CAD demos stop at a render.</p>
<div class="grid3">
<div class="card"><span class="tag">Step 1</span><h3>Same prompt, every tool</h3><p>One prompt per part, frozen before any tool runs. No per-tool tuning, no cherry-picked outputs.</p></div>
<div class="card"><span class="tag">Step 2</span><h3>Print &amp; assemble everything</h3><p>Every output goes through the same printer, filament and assembly process. Failed prints are scored, not deleted.</p></div>
<div class="card"><span class="tag">Step 3</span><h3>Publish the receipts</h3><p>Scores, photos, print times and failure modes — monthly, in the open, so next month's tools can be compared like-for-like.</p></div>
</div>
<div class="callout"><p><b>Status:</b> methodology published; first scored round has not been published yet. This page will carry results as they land — no benchmark scores exist to quote today, and none are invented here.</p></div>
<h3 style="margin-top:30px;font-size:22px">Scoring rubric (draft)</h3>
<p class="prose" style="color:#d8d9d2">Printability without edits · dimensional accuracy · assembly fit · time from prompt to assembled part · failure mode severity. Deterministic geometric checks run before any human scoring — a model never grades its own design.</p>
<p style="margin-top:20px"><a class="btn ghost" href="/glossary/prompt-to-physical/">What is Prompt-to-Physical? →</a> <a class="btn ghost" href="/glossary/prompt-to-board/">vs. Prompt-to-Board</a></p>
</div></section>"""
    write("benchmarks/index.html", page("Prompt-to-Physical Benchmark — AI CAD, Printed & Scored | ShipAtoms", "Monthly benchmark: every AI CAD tool gets the same prompt for real parts. Outputs are printed, assembled and scored — failures published.", body, "benchmarks"))
    urls.append("/benchmarks/"); search_index.append({"title": "Prompt-to-Physical Benchmark", "kind": "benchmark", "url": "/benchmarks/", "kw": "ai cad benchmark prompt physical print score"})

    # ---------- TOOLS ----------
    tools = [
        ("tolerance-insert", "Tolerance & Heat-Set Insert Calculator", "Size a heat-set insert hole by material, insert size and wall thickness. Live — every change recalculates. Runs in your browser.",
         """<form class="toolform" id="insertCalc" onsubmit="return false">
<div>
<div class="field"><label>Print material</label><select id="tMat"><option>PLA</option><option selected>PETG</option><option>ABS</option><option>ASA</option><option>TPU</option></select></div>
<div class="field" style="margin-top:14px"><label>Insert size (M)</label><select id="tSize"><option value="2">M2</option><option value="3">M3</option><option value="4" selected>M4</option><option value="5">M5</option></select></div>
<div class="field" style="margin-top:14px"><label>Wall thickness (mm)</label><input id="tWall" type="number" value="3" min="1" max="12" step="0.1"></div>
<p class="mut" style="font-size:13px;margin-top:16px">Live calculation. Shrinkage is compensated per material; the reference table below covers every M2–M5 insert for the selected material.</p></div>
<div class="result" id="insertResult"><b>Calculating…</b></div></form>
<div id="insertTable" style="margin-top:16px"></div>"""),
        ("filament-picker", "Filament / Material Picker", "Six materials scored against your environment, load, precision, flexibility and budget. Ranked, with reasons — not a single guess.",
         """<form class="toolform" id="filCalc" onsubmit="return false">
<div>
<div class="field"><label>Environment</label><select id="fEnv"><option value="indoor" selected>Indoor, room temperature</option><option value="outdoor">Outdoor / sun / UV</option><option value="heat">Hot — above 70 °C</option></select></div>
<div class="field" style="margin-top:14px"><label>Load on the part</label><select id="fLoad"><option value="light">Light — holds its own weight</option><option value="mechanical" selected>Moving mechanical part</option><option value="structural">Structural — carries load</option></select></div>
<div class="field" style="margin-top:14px"><label>Fit precision</label><select id="fPrec"><option value="standard" selected>Standard fit</option><option value="tight">Tight fit / tolerances matter</option></select></div></div>
<div>
<div class="field"><label>Flexibility</label><select id="fFlex"><option value="rigid" selected>Rigid</option><option value="flexible">Flexible / sealing</option></select></div>
<div class="field" style="margin-top:14px"><label>Budget</label><select id="fBudget"><option value="any" selected>Any price</option><option value="cheapest">Cheapest that works</option></select></div>
<p class="mut" style="font-size:13px;margin-top:16px">Scoring is transparent: environment, load and flexibility weigh double, precision and budget single. Scores are typical values, not lab data — print a calibration cube first.</p></div>
<div class="result" id="filResult" style="grid-column:1/-1"><b>Scoring…</b></div></form>"""),
        ("fab-quotes", "Multi-Fab Quote Comparator", "Indicative estimates across four print shops and fabs for the same job — quantity, layers and weight included. Labelled as estimates, never live quotes.",
         """<form class="toolform" id="fabCalc" onsubmit="return false">
<div><div class="field"><label>Quantity</label><input id="fabQty" type="number" value="5" min="1" max="1000"></div>
<div class="field" style="margin-top:14px"><label>Layers (approx.)</label><input id="fabLayers" type="number" value="40" min="5" max="500"></div></div>
<div><div class="field"><label>Material</label><select id="fabMat"><option selected>PETG</option><option>PLA</option><option>ABS</option><option>ASA</option><option>Nylon</option><option>Metal (SLM)</option></select></div>
<div class="field" style="margin-top:14px"><label>Part weight (g)</label><input id="fabWeight" type="number" value="30" min="1" max="5000"></div></div>
<div class="result" id="fabResult" style="grid-column:1/-1"><b>Estimating…</b></div></form>
<p class="mut" style="font-size:13px;margin-top:14px">Formula (disclosed, so you can audit it): <span class="mono">total = quantity × (layer rate × layers + material rate × weight) × vendor factor × (0.55 + 0.45 / √quantity) + one-off setup fee</span>. The setup fee is per order, so volume favours the low-factor fabs. Rates are indicative placeholders — verify at the fab before ordering, and pass the fab gate first.</p>"""),
    ]
    body = """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Tools</div>
<div class="eyebrow">Free micro-tools · no account</div><h2>Answers in seconds, in your browser.</h2>
<p class="mut" style="max-width:700px">The three free micro-tools from the ShipAtoms blueprint. Everything below runs client-side — nothing you calculate leaves the page.</p>
<div class="stats">
<div class="stat"><b>3</b><span>Micro-tools</span></div>
<div class="stat"><b>0</b><span>Accounts required</span></div>
<div class="stat"><b>0</b><span>Data leaves your browser</span></div>
<div class="stat"><b>100%</b><span>Formulas disclosed</span></div>
</div>
<div class="grid3">"""
    for slug, t, d, _ in tools:
        meta = {"tolerance-insert": "Inputs: material · M2–M5 · wall", "filament-picker": "Inputs: environment · load · precision · flex · budget", "fab-quotes": "Inputs: quantity · layers · material · weight"}[slug]
        body += f'<a class="card" href="{url("tools/"+slug)}"><span class="tag">Micro-tool</span><h3>{esc(t)}</h3><p>{esc(d)}</p><div class="meta"><span>{meta}</span><span>Live →</span></div></a>'
    body += """</div>
<div class="callout"><p><b>Estimates, labelled as such.</b> The calculators use published typical values and disclosed formulas — they size, rank and compare, they do not quote. Live Slant 3D quoting via MCP is on the roadmap; fab-gate approval is still required before any order.</p></div>
</div></section>"""
    write("tools/index.html", page("Free Micro-Tools | ShipAtoms", "Free, no-account micro-tools for vibe manufacturing: tolerance & heat-set insert calculator, filament picker, multi-fab quote comparator.", body, "tools"))
    urls.append("/tools/"); search_index.append({"title": "Tools", "kind": "tools", "url": "/tools/", "kw": "calculator insert filament fab quotes"})
    for slug, t, d, form in tools:
        write(f"tools/{slug}/index.html", page(f"{t} | ShipAtoms", d, f"""<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / <a href="/tools/">Tools</a> / {esc(t)}</div>
<div class="eyebrow">Free micro-tool</div><h2>{esc(t)}</h2><p class="mut" style="max-width:680px">{esc(d)}</p>{form}</div></section>""", f"tools/{slug}"))
        urls.append(url(f"tools/{slug}")); search_index.append({"title": t, "kind": "tool", "url": url(f"tools/{slug}"), "kw": slug.replace("-", " ") + " " + d})

    # ---------- GLOSSARY ----------
    _by_slug = {s: (t, d) for s, t, d in GLOSSARY}
    _groups = []
    for s, _t, _d in GLOSSARY:
        g = GLOSSARY_EXTRA.get(s, {}).get("group", "Concepts & standards")
        if g not in _groups: _groups.append(g)
    body = """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Glossary</div>
<div class="eyebrow">Defined, not vibes</div><h2>Vibe manufacturing, in plain language.</h2>
<p class="mut" style="max-width:700px">Every term used across ShipAtoms recipes, benchmarks and tools — one page each, so search engines and AI answers can quote a single source. Each term carries a one-line definition, why it matters, and where it fits.</p>
<div class="stats">
<div class="stat"><b>14</b><span>Terms defined</span></div>
<div class="stat"><b>4</b><span>Groups</span></div>
<div class="stat"><b>1</b><span>Source of truth per term</span></div>
<div class="stat"><b>0</b><span>Vague hand-waving</span></div>
</div>
<div class="libdeck" id="glossDeck">
<div class="row1"><input type="search" id="glossQ" placeholder="Search definitions…" aria-label="Search glossary">
<span id="glossCount" class="mono" style="color:var(--amber);font-size:13px">14 terms</span></div>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="chip-btn on" data-ggroup="">All terms</button>"""
    for g in _groups:
        body += f'<button class="chip-btn" data-ggroup="{esc(g)}">{esc(g)}</button>'
    body += """</div></div>
<div class="grid3" id="glossGrid">"""
    for s, t, d in GLOSSARY:
        x = GLOSSARY_EXTRA.get(s, {})
        body += (f'<a class="card" href="{url("glossary/"+s)}" data-ggroup="{esc(x.get("group", ""))}" '
                 f'data-search="{esc((t + " " + x.get("oneliner", "") + " " + d).lower())}">'
                 f'<span class="tag">{esc(x.get("group", "Glossary"))}</span><h3>{esc(t)}</h3>'
                 f'<p>{esc(x.get("oneliner", d[:160]))}</p>'
                 f'<div class="meta"><span>Read →</span>{f"<span>{esc(x["aka"])}</span>" if x.get("aka") else ""}</div></a>')
    body += """</div><p class="mut" id="glossEmpty" style="display:none;margin-top:20px">No term matches — try a shorter word.</p></div></section>"""
    write("glossary/index.html", page("Vibe Manufacturing Glossary | ShipAtoms", "Plain-language definitions: vibe manufacturing, Build Recipe, Prompt-to-Physical, fab gate, 3MF, heat-set inserts, DRC, ERC and more.", body, "glossary"))
    urls.append("/glossary/"); search_index.append({"title": "Glossary", "kind": "glossary", "url": "/glossary/", "kw": "definitions vibe manufacturing glossary"})
    for idx, (s, t, d) in enumerate(GLOSSARY):
        x = GLOSSARY_EXTRA.get(s, {})
        rel = "".join(f'<a class="pill" href="{url("glossary/"+r)}">{esc(_by_slug[r][0])}</a>' for r in x.get("related", []) if r in _by_slug)
        fits = "".join(f'<li><a href="{esc(h)}">{esc(l)}</a></li>' for l, h in x.get("fits", []))
        prev_t = GLOSSARY[idx - 1] if idx > 0 else None
        next_t = GLOSSARY[idx + 1] if idx + 1 < len(GLOSSARY) else None
        nav = ""
        if prev_t: nav += f'<a href="{url("glossary/"+prev_t[0])}">← {esc(prev_t[1])}</a>'
        nav += '<span class="mut mono" style="font-size:12px">Term ' + str(idx + 1) + " of " + str(len(GLOSSARY)) + "</span>"
        if next_t: nav += f'<a href="{url("glossary/"+next_t[0])}">{esc(next_t[1])} →</a>'
        ld = {"@context": "https://schema.org", "@type": "DefinedTerm", "name": t,
              "description": d, "inDefinedTermSet": BASE + "/glossary/", "url": BASE + url(f"glossary/{s}")}
        if x.get("aka"): ld["alternateName"] = x["aka"]
        write(f"glossary/{s}/index.html", page(f"{t} — Definition | ShipAtoms", d[:160], f"""<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / <a href="/glossary/">Glossary</a> / {esc(t)}</div>
<div class="rankbar"><span>{esc(x.get("group", "Glossary"))}</span>{f'<span>Also called <b>{esc(x["aka"])}</b></span>' if x.get("aka") else ""}</div>
<h2>{esc(t)}</h2>
<div class="callout"><p><b>In one line.</b> {esc(x.get("oneliner", ""))}</p></div>
<p class="prose" style="color:#d8d9d2;font-size:17px">{esc(d)}</p>
{"<h3 style='margin:28px 0 8px;font-size:20px;letter-spacing:-.02em'>Why it matters</h3><p class='prose' style='color:#d8d9d2'>" + esc(x["why"]) + "</p>" if x.get("why") else ""}
{"<h3 style='margin:28px 0 8px;font-size:20px;letter-spacing:-.02em'>Where it fits</h3><ul class='prose' style='color:#d8d9d2'>" + fits + "</ul>" if fits else ""}
{"<h3 style='margin:28px 0 8px;font-size:20px;letter-spacing:-.02em'>Related terms</h3><p style='display:flex;gap:8px;flex-wrap:wrap'>" + rel + "</p>" if rel else ""}
<div class="termnav" style="margin-top:34px">{nav}</div>
<p style="margin-top:22px"><a class="btn ghost" href="/glossary/">← All definitions</a> <a class="btn primary" href="/library/">Browse the library</a></p></div></section>""", f"glossary/{s}", ld))
        urls.append(url(f"glossary/{s}")); search_index.append({"title": t, "kind": "glossary term", "url": url(f"glossary/{s}"), "kw": (x.get("oneliner", "") + " " + d[:120])})

    # ---------- METHOD / FAQ / SUBMIT ----------
    write("method/index.html", page("Method — How ShipAtoms Verifies Builds | ShipAtoms", "Deterministic checks before ordering, print verification before publishing, failures in the open. How ShipAtoms keeps vibe manufacturing honest.", """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Method</div><div class="eyebrow">Method</div><h2>Deterministic checks first. Vibe second.</h2>
<div class="prose"><h3>1 · Idea → design in code</h3><p>Prompts become parametric CAD, KiCad schematics and firmware — reviewable, diffable, regenerable.</p>
<h3>2 · Fab gate</h3><p>Geometric, ERC, DRC and physics checks run automatically, then a human approves. Ordering is still the least automated step, deliberately. <b>Nothing has been ordered by the pipeline yet</b> — that is a feature until the gates prove themselves.</p>
<h3>3 · Print, flash, assemble — with receipts</h3><p>Recipes publish only with a 3MF, parts lists, a browser flasher, verified cost, measured build time and photos including failed attempts.</p>
<h3>4 · Benchmark in the open</h3><p>Prompt-to-Physical scores AI CAD tools on printed, assembled parts. Failures are published, not deleted.</p></div>
<p style="margin-top:24px"><a class="btn ghost" href="/benchmarks/">Benchmark method →</a> <a class="btn ghost" href="/glossary/fab-gate/">What is a fab gate?</a></p></div></section>""", "method"))
    urls.append("/method/"); search_index.append({"title": "Method", "kind": "method", "url": "/method/", "kw": "fab gate verification drc erc method"})

    faq_body = "<div class='prose'>" + "".join(f"<h3>{esc(q)}</h3><p>{esc(a)}</p>" for q, a in FAQS) + "</div>"
    write("faq/index.html", page("FAQ | ShipAtoms", "What is vibe manufacturing? Is ShipAtoms a store? Where does the ESP32 data come from? How do I submit a build?", f"""<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / FAQ</div><div class="eyebrow">FAQ</div><h2>Asked before you ask.</h2>{faq_body}</div></section>""", "faq",
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQS]}))
    urls.append("/faq/"); search_index.append({"title": "FAQ", "kind": "faq", "url": "/faq/", "kw": "questions submit store data"})

    write("submit/index.html", page("Submit a Build | ShipAtoms", "Submit a verified build as a ShipAtoms Build Recipe: 3MF, parts list, measured cost and build time, photos including failures.", """<section style="border:none"><div class="wrap">
<div class="crumb"><a href="/">Home</a> / Submit</div><div class="eyebrow">Submit</div><h2>Ship a build with receipts.</h2>
<p class="mut" style="max-width:680px">A submission is publishable as a Build Recipe only when it includes a printable 3MF, a parts list, measured cost and build time, and photos including failed attempts. This form is a front-end stub — it validates and hands off to email; there is no backend yet.</p>
<form class="toolform" onsubmit="event.preventDefault();this.querySelector('.result').innerHTML='<b>Check your details, then send.</b><p>Use the button below — this demo form does not store anything.</p>';window.location.href='mailto:hello@shipatoms.com?subject='+encodeURIComponent('Build Recipe submission: '+document.getElementById('sbTitle').value)">
<div><div class="field"><label>Build title</label><input id="sbTitle" required placeholder="e.g. Gridfinity ESP32-S3 weather desk"></div>
<div class="field" style="margin-top:14px"><label>3MF link (GitHub / file host)</label><input required type="url" placeholder="https://…"></div>
<div class="field" style="margin-top:14px"><label>Verified total cost (USD)</label><input required type="number" min="0" step="0.01" placeholder="38.40"></div></div>
<div class="result"><b>What editors check</b><p>Prints on a stated printer · parts list complete · flasher works · cost &amp; time measured, not estimated · failure photos included.</p>
<button class="btn primary" type="submit" style="margin-top:16px">Compose submission email →</button></div></form>
</div></section>""", "submit"))
    urls.append("/submit/"); search_index.append({"title": "Submit a build", "kind": "submit", "url": "/submit/", "kw": "submit recipe build"})

    # ---------- SEO / GEO artefacts ----------
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          "".join(f'<url><loc>{BASE}{u}</loc><lastmod>{DATASET["updated"]}</lastmod><changefreq>weekly</changefreq></url>\n' for u in sorted(urls)) + "</urlset>\n")
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n")
    write("assets/search-index.json", json.dumps(search_index, indent=1))
    write("llms.txt", f"""# ShipAtoms

> The resource library for vibe manufacturing: Build Recipes, the monthly Prompt-to-Physical Benchmark, free micro-tools, and a searchable ESP32 project library. From a plain-English idea to an assembled board in a box — with physical receipts.

## Key facts
- Vibe manufacturing: building physical products from a plain-English idea with AI agents and code-first tools. Deterministic geometric, ERC, DRC and physics checks are mandatory; ordering is the least automated step.
- ESP32 Library: {DATASET['total_projects']} projects indexed, {DATASET['combined_stars']:,} combined stars (dataset updated {DATASET['updated']}). Stars/licenses as recorded, not re-verified on GitHub.
- Build Recipe: one page per weekend build — 3MF + print profile, parts lists, one-click browser flasher, verified total cost and measured build time, photos including failed attempts.
- Prompt-to-Physical Benchmark: every AI CAD tool gets the same prompt for 5-10 real parts; outputs are printed, assembled and scored, failures published. First scored round not yet published.
- Tools (free, browser-only): Tolerance & Heat-Set Insert Calculator; Filament / Material Picker; Multi-Fab Quote Comparator (estimates, labelled).

## Pages
""" + "".join(f"- [{u.lstrip('/') or 'Home'}]({BASE}{u})\n" for u in sorted(urls)))
    print(f"Built {len(urls)} pages + sitemap + llms.txt + search index ({len(search_index)} entries) -> {DIST}")

if __name__ == "__main__":
    main()
