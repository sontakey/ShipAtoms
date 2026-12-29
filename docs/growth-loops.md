# Weekly ShipAtoms checks

## MCP usage

The HTTP tools write one `shipatoms.mcp` JSON event per call to the function log. No database, account identifier, request metadata or public stats endpoint is involved. Only empty searches retain a query, limited to 80 characters of recognized technical words and part numbers. A blank query means no terms survived. Unknown tool names become `unknown`. Invalid calls count separately from searches with zero results.

From a CLI checkout linked to the production ShipAtoms project, run the following with Vercel CLI 58.8.0.

```sh
set -o pipefail
vercel logs --project prj_mVu549bLaI2weI2F6m2hG80tB8kX --scope team_nZ98TMx5s8pjLaFvpyIaux0r --environment production --since 24h --query 'shipatoms.mcp' --limit 10000 --json | node scripts/mcp-stats.mjs
```

For an existing JSON Lines export covering the desired interval, run `node scripts/mcp-stats.mjs < mcp-week.jsonl`. The reducer accepts bare events, request logs with nested messages and individual log envelopes. It prints totals, counts by tool, the fraction of valid calls with zero matches and the 25 most frequent retained misses. Vercel keeps about one day of these logs on the current plan, so collect a summary every day and add the daily totals for a weekly view. Counts cover only the supplied records. Check retention and result limits. If a week exceeds either, collect shorter non-overlapping intervals before they expire. Pipe the exports directly to the reducer and keep only the aggregate. Avoid saving raw Vercel request metadata.

Each record has a canonical `sourceUrl`, `sourceDate` and tracked `citationUrl`. Markdown includes the same information. The date comes from the guide review, verified software record, hardware check, catalog update or trends snapshot. Partial packs remain unverified. Look for `ref=mcp` in GA4 page locations.

## Flash attempts

The shared Web Serial writer queues `flash_start` after validation and confirmation, followed by `flash_success` on verification or `flash_fail` on a write failure or disconnect. The parameters identify the board and firmware slugs. Custom uploads use `local-bin` and fall back to the detected chip when no board is selected. No filenames, device identifiers or error messages are sent. Canceled port selection, preflight checks and third-party installer visits do not count as writes. A closed tab or blocked analytics can leave a missing event.

The README button uses `ref=flash-button` and is offered only for firmware with a direct or official browser install path. Each guide explains which methods the selected board supports. The site cannot observe the outcome of installs on other domains.

## Top 10

Run `npm run top:weekly` once each Monday after the category trend refresh lands. A weekly routine is needed. The existing category publisher stages only its two trend files. No scheduler or automatic release is installed here.

The generator uses Monday UTC and reads the existing category scores. It requires an observation from the current week, checks live project URLs and freezes the first successful selection in `data/top/YYYY-MM-DD.json`. It maintains `data/top/weeks.json` and never overwrites a published week. Repeated runs reuse that file without a network request. If a live URL fails, resolve the discrepancy before retrying. Review the ten lessons, media provenance and safety exclusions, then include both files in the reviewed release. Keep the original media available to archived editions.

The public formula is on `/top#score`. The current edition also has a permanent `/top/YYYY-MM-DD` page. Use the dated README snippets so the badge and its `ref=leaderboard` link stay with that edition. An undated badge URL follows the latest list and returns 404 after a project drops off.

## Project guides

Only entries in `data/project-setup.json` replace a profile’s setup section and add troubleshooting. Verify the linked README and manuals again before revising the checked date. These are documentation checks, with no bench validation implied.
