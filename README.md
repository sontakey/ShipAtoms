# ShipAtoms

The resource library for **vibe manufacturing** — Build Recipes, the monthly
Prompt-to-Physical Benchmark, free micro-tools, and a searchable ESP32 project
library. From a plain-English idea to an assembled board in a box, with receipts.

Direction: **A · Modal catalog** — dark, dense, library-first.

## Build

```bash
python3 build.py          # generates dist/ (stdlib only, no dependencies)
python3 -m http.server 8411 --directory dist
```

`build.py` renders 250 static pages from `esp32-projects-full.json` +
`data.py` + `assets/` (style, search, hero pixel animation, micro-tools).
Generated: sitemap, `robots.txt`, `llms.txt` (GEO), `search-index.json`,
per-page JSON-LD. If the full dataset file is absent, it falls back to the
top-30 seed in `data.py`.

## Data provenance

`esp32-projects-full.json` is the full 224-record `projects` array (all 21
keys, verbatim) from
`vibe-manufacturing-wiki/07-pipelines-and-experiments/esp32-projects.json`
on anton-server, updated 2026-12-25 (581,488 combined stars). Stars, licenses
and push dates are as recorded there, not re-verified on GitHub.

## Status

- ✅ ESP32 Library — all 224 projects, one page each, with PCB/CAD/KiCad/capability facts
- ✅ 14 glossary definitions, 3 working micro-tools, ⌘K search, sitemap, `llms.txt`, JSON-LD
- ⏳ Published Build Recipes, first scored Prompt-to-Physical round — no
  scores exist yet and none are invented.
