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

`build.py` renders 56 static pages from `data.py` + `assets/` (style, search,
hero pixel animation, micro-tools). Generated: sitemap, `robots.txt`,
`llms.txt` (GEO), `search-index.json`, per-page JSON-LD.

## Data provenance

`data.py` holds the top 30 of 224 records transcribed 2026-12-25 from
`vibe-manufacturing-wiki/07-pipelines-and-experiments/esp32-projects.json`
on anton-server (581,488 combined stars). Stars, licenses and push dates are
as recorded there, not re-verified on GitHub. Import the remaining 194 records
into `data.py` when regenerating.

## Status

- ✅ ESP32 Library (top 30), 14 glossary definitions, 3 working micro-tools
- ✅ Search (⌘K), sitemap, `llms.txt`, JSON-LD, pixel hero animation
- ⏳ Remaining 194 dataset records, published Build Recipes, first scored
  Prompt-to-Physical round — no scores exist yet and none are invented.
