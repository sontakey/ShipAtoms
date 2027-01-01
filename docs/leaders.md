# ShipAtoms Leaders board

Public pages: https://shipatoms.com/leaders and https://shipatoms.com/leaders/<category>.

The board ranks the leaders in 13 categories every day from real, recorded signals. It is refreshed by `scripts/refresh-leaders.mjs`.

## Categories

AI PCB design and routing, AI schematic generators, Text-to-CAD and AI CAD, CAD-as-code, PCB-as-code, Fab and EDA MCP servers, Parts and BOM tools, AI hardware models and benchmarks, Boards and dev kits, Physical AI and robots, Open wearables, 3D printing tools, End-to-end prompt-to-hardware platforms.

Membership lives in `data/leaders-roster.json`, drawn from the existing catalog (projects, software, PCB tools, the vibe-manufacturing platform tracker, AI category collections, the physical AI directory, the open wearables collection and the product catalog). Boards membership is generated from `data/products.json` (development boards, displays, vision, audio, handheld, Linux and single-board computers). Edit the roster to add or remove an entry.

## Inputs

- GitHub GraphQL: stars, forks, archived flag, last push, latest release, creation date. Uses `GH_TOKEN` or `GITHUB_TOKEN`.
- Daily snapshots in `data/leaders/snapshots/<day>.json` (compact arrays). History from 2026-12-28 to 2026-12-31 was seeded from the category-trends GitHub snapshots on anton-server. Snapshots older than 45 days are pruned.
- Package downloads (PyPI/npm, last 7 days) from `~/shipatoms-growth-loop/trends-snapshots/<day>.adoption.json` when present, or `--adoption PATH`.
- X demo engagement from `data/x-demos.json` (clips whose `projects` list the repo; boards match the board name in the clip text).
- Daily rank records in `data/leaders/ranks/<day>.json`, used for weekly movers.
- The previous day's leaders in `data/leaders-previous.json`.

## Score

Score = 35% momentum + 40% adoption + 25% quality. Each component is a percentile (0-100) within the category.

- Adoption: log of stars + 0.5 x forks; blended 75/25 with log of package downloads where recorded.
- Momentum: 70% log of stars gained per day over the available snapshot window (7-day window once it exists, otherwise growth since the earliest snapshot that contains the repo; neutral 50 when no history exists), 30% activity freshness, plus X demo engagement when clips exist.
- Quality: maintenance freshness, 2^(-days/45) on the last push and 2^(-days/90) on the last release.
- Archived repos and repos with no push or release in 180 days or more are excluded from leader positions and listed under "Not in the ranking".
- Boards: 65% catalog adoption (projects plus software guides listing the board) and 35% X demo engagement (neutral 50 when a board has no clips).
- Closed-source tools without a public repository are listed with the signals they lack and are not ranked.
- Benchmark papers mostly score general AI models, not catalog tools, so benchmark scores are linked but not mixed into the ranking.

## Outputs

- `data/leaders.json`: everything the pages render.
- `data/leaders-changes.json`: new number 1, moves of 2+ places in a top 10, newcomers entering a top 5, movers and fastest growing.
- `data/leaders/snapshots/<day>.json`, `data/leaders/ranks/<day>.json`, `data/leaders-previous.json`.
- `data/leaders-wiki.md`, and on anton-server the wiki note `/Users/anton/Obsidian/vibe-manufacturing-wiki/08-oss-and-business/category-leaders.md` (written automatically when that folder exists, or pass `--wiki PATH`). The wiki-sync job also copies `data/leaders-wiki.md` from GitHub main into that note.

The pages use ISR (`revalidate = 900`) and, on Vercel, read `data/leaders.json` from raw GitHub main, like Reels. A daily data commit is picked up without a code change.

## Commands

Refresh without committing (safe any time):

    node scripts/refresh-leaders.mjs

Dry run (no files written):

    node scripts/refresh-leaders.mjs --dry-run

Daily routine command (refresh, commit data as sontakey, rebase on origin/main, push):

    node scripts/refresh-leaders.mjs --commit

Run the daily command only outside the deploy freeze: not between 8:45 AM and 1:30 PM CT. The script refuses `--commit` inside that window unless `--force-window` is passed. Recommended time: about 7:00 AM CT, after the 6:35 AM category-trends snapshot, or any time after 1:30 PM CT.

The script is idempotent: rerunning on the same day replaces that day's snapshot and recomputes from earlier days, and keeps the previous day's leaders for the changes list.

Options: `--day YYYY-MM-DD`, `--offline` (reuse today's snapshot without calling GitHub), `--dry-run`, `--wiki PATH`, `--adoption PATH`, `--commit`, `--force-window`.
