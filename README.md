# ShipAtoms v2

Website: [ShipAtoms](https://shipatoms.com)

Open the [local review build](http://127.0.0.1:3328) or the [verification guide](verification/REVIEW.md). This is a standalone Next.js App Router project. Use this directory as the Vercel project root. No deployment is configured.

See the [ESP32 build planner and read-only MCP guide](PLANNER.md) for local setup, reviewed projects and import limits.

## MCP server

ShipAtoms runs a free, read-only MCP server for searching open hardware projects, board specs, pinouts and firmware. No account or API key is needed.

- Endpoint (Streamable HTTP): https://shipatoms.com/api/mcp
- Setup for Claude Code, Cursor and Codex: https://shipatoms.com/mcp
- Official MCP Registry name: `com.shipatoms/catalog` ([server.json](server.json))

```sh
claude mcp add --transport http shipatoms https://shipatoms.com/api/mcp
```

## Run

Use a current supported Node.js release, npm and the local lockfile. Run `npm ci`, `npm run build`, then `npm start -- -H 127.0.0.1 -p 3328`. For editing use `npm run dev`. The production build uses local data and assets. No vault, account, network fetch or API key is needed for rendering.

After committing new catalog records, run `npm run seo:dates` to seed their history. The production build compares rendered main content with `data/page-hashes.json`, updates `data/page-dates.json` and renders again when modification dates advance. Commit both generated files with the release so clean builds share the same baseline. Article publication comes from editorial records and git history.

The default theme is light. The navbar switch persists the choice under `shipatoms-theme-v2`. The head script sets it before first paint. The opening animation loads four reviewed surfaces in a worker and moves 16,384 particles between them in WebGL2. Devices without WebGL2 use a silent, theme-matched loop. Reduced motion and data saver use the opening still. The separate assembly stage loads Three.js on demand with WebGPU, WebGL2 or a Canvas 2D fallback. Motion stops offscreen and in hidden documents. The three topic emblems use CSS 3D transforms without additional graphics contexts.

The global search shortcut opens a dialog. It fetches the static page and tool index from `/api/search` only on first use. Use the arrow keys to select a result, Enter to open it and Escape to close.

## Data and provenance

- [Project records](data/projects.json) come from the read-only ESP32 JSON and Markdown catalog, the additive manufacturing index and its five linked pillar notes, and the open-source tools and MCP inventory. The vault contains six Markdown files in the additive folder, including the index. A repository can belong to multiple collections.
- [Site descriptions](data/sites.json) and [resource definitions](lib/resources.ts) are curated from the PCB, CAD, factory, BOM and business research with public references. [Pin tables](data/pins.json) follow the exact Espressif board revisions. [Calculation constants](lib/spec.ts) include source URLs. The catalog snapshot is dated December 25, 2026. The reference check was December 26, 2026.
- `npm run ingest` rebuilds the project data on the research Mac. `python3 -B scripts/check-data.py` checks all ESP32 metadata, the additive URL set and selected summaries. Editorial changes live in [edits.json](data/edits.json). Counts are derived from memberships.
- [Badge evidence](data/evidence.json) links a license and a project-specific CAD or print file at a pinned commit. Review candidate paths and license terms manually after refreshing using [evidence.py](scripts/evidence.py). A missing badge means the site has no reviewed file pair. A badge does not guarantee manufacturing success.
- [Asset sources](public/SOURCES.md), [logo provenance](public/logos/SOURCES.md), [capture results](data/captures.json) and [repository image URLs](data/images.json) record asset origins. Run `npm run assets` to fill the local cache. Set `REFRESH=1` to replace existing previews. Run `sh scripts/run npm run snapshots` with local Chrome for site captures. Check blocked sites and review screenshots before adding a site to the published list.
- Render the custom images with `sh scripts/run blender -b --factory-startup -P scripts/studio.py`, then `node scripts/phosphor.mjs` and `sh scripts/run node scripts/og.mjs`. These are editorial illustrations.
- [The shared page index](lib/index.ts) drives static generation, sections, metadata and internal links. [Export helpers](lib/exports.ts) produce the sitemaps and both Markdown catalogs.

## Project animations

Add a project through the regular catalog workflow and run `npm run build`. Both project templates include a silent eight-second loop at `/projects/<slug>#animation`. The entry's summary, capabilities and source evidence determine the set and the sequence of two to four animated shots. A reviewed film takes priority while its repository and source revision match. Both formats play automatically in view, respect reduced motion and data saver, and keep the official lead image and credits.

Run `npm run motion:gallery` to browse the full library offline in `verification/motion/watch.html`. Use `npm run motion:report` for coverage, stale film pins and the leaders in the current trend snapshot. With Playwright Chromium installed, `npm run motion:check` checks the artwork for duplicates, movement and loop closure across the catalog. See the [motion studio guide](scripts/motion/README.md) for the homepage choreography, Vork sets, browser tests, MP4 exports, the RuView and Blender scenes, and local CAD studies.

## Verification

Run `npm run check` and `npm run build`. With the production server on port 3328, run `sh scripts/run npm run audit`, `sh scripts/run npm run verify`, `sh scripts/run npm run access` and `sh scripts/run npm run metrics`. Run `sh scripts/run npm run gpu` separately from other browser jobs to sample actual render calls without competing tests. Run `npm run unicode` after building to check the project text, generated pages, response bodies and client chunks for emoji. Use SVG icons or plain text for interface elements. Metrics use a local browser and simulated touch. Run the metrics check only with subscriptions off. Playwright checks block external traffic. Loopback hosts skip external analytics, including during local Lighthouse runs.

## Optional updates

No webhook is configured. To open signups in a future build, set the server-only HTTPS variable `SUBSCRIBE_WEBHOOK_URL` and rebuild. The handler validates email addresses and posts JSON containing only the email field. It treats only a successful upstream response as acceptance. Keep credentials out of source. The app contains no purchasing or quote submission integration.

## Field notes

The [blog index](http://127.0.0.1:3328/blog) uses the same [metadata](lib/blog/meta.json) as search and [post pages](app/blog/[slug]/page.tsx). The [parser](lib/blog/index.ts) resolves links against the [source list](lib/blog/sources.json). Preserve the stable heading IDs when changing a title. Update the editorial date before public release. Markdown versions, [checklists and statistics](lib/blog/downloads.ts), RSS, sitemap sections and the LLM digest are generated with the site. The [entity registry](lib/blog/entities.json) maps stable IDs to article-specific roles, project slugs and site IDs. Use the same ID across posts. The [December analysis](lib/blog/catalog-2026-12-25.json) freezes sorted repository slugs, the Design tools subset and the recorded file evidence for the pillar. Keep it fixed when updating the live catalog. Private research and plans stay under the internal directory.

Use `sh scripts/run npm run blog:art` to regenerate the blog illustrations with the [shared bitmap alphabet](lib/glyphs.mjs). WebGPU can use an OffscreenCanvas worker. Rendering falls back to the main thread where required. Use `npm run blog:verify` for metadata, structured data, feeds, downloads and article layouts. Use `npm run responsive` for both themes. Run `sh scripts/run npm run perf` on its own to save the local Lighthouse reports. Then run `sh scripts/run node scripts/performance-report.mjs` to rebuild the [report index](verification/performance/REVIEW.md). The [blog review](verification/blog/REVIEW.md) links to the screenshots.

## Project evidence and Author Map

The static build reads `data/projects.json` and `data/sources.json`. It needs no GitHub token or live GitHub requests. The three first-party utilities use the resource template. Vendor cards keep their direct external destinations.

After adding a project through the catalog workflow, check its unique slug, public repository, original summary, category and local preview. Run from the repository root with Python 3 and the personal sontakey GitHub CLI account active.

```sh
python3 -B scripts/enrich.py
python3 -B scripts/catalog_sources.py
python3 -B scripts/review_files.py
python3 -B scripts/catalog_sources.py
```

The first pass pins public metadata, a recursive file tree and README in the ignored local cache. The second command indexes a representative path per file type. The third retrieves selected text files at the pinned revision. The final pass extracts board IDs from the selected PlatformIO file. For a refresh, move both `.cache/<slug>.json` and `.cache/<slug>.review` aside together before rerunning. Cached entries are skipped. Inspect failed fetches and short README warnings before committing. Only commit the condensed source index, never the raw cache.

Review the diff against the pinned README, configuration and license. Feature labels come from terms discussed upstream and can include alternatives. A file may be a fixture, example or one variant. The scan skips non-ASCII filenames and some dependency paths. A missing match does not establish absence. Check hardware licensing independently before manufacture. Short means fewer than 350 non-whitespace characters after stripping URLs and HTML. Owner pages reflect GitHub account types and make no claim of sole authorship.

Run `python3 -B scripts/fetch_authors.py` and then `node scripts/authors.mjs` to rebuild the public profile snapshot. Pass `--refresh` to the Python command for fresh account metadata. The second step strips pictographs, assigns the most frequent indexed field and synthesizes descriptions from catalog and repository evidence. Locations, bios and company names are self-reported. Avatar requests go directly to GitHub with a fixed-size initials fallback.

The TypeScript loader in `lib/profiles.ts` reads the six numbered JSON objects under `data/profiles/` at build time. Each slug maps to a ProjectProfile. Missing or empty batches leave the existing source-backed pages available. Rebuild after a batch changes. The full profile supplies the article, external resources, visible FAQs, structured data and machine-readable export. Review the generated alternatives links and related projects in `components/RichProfile.tsx` and `lib/source.ts`.

The Author Map renders all owners in eight deterministic clusters and keeps a separate HTML directory below the diagram. Larger nodes indicate more indexed projects. A square center marks an organization. Use the arrow keys on the selected node or choose an account from the list. Search and filters affect the diagram only.

For local verification run `npm ci`, `npm run build` and `npm run start -- -H 127.0.0.1 -p 34871`. In a second shell run the following with Chrome installed.

```sh
mkdir -p verification .cache
export BASE=http://127.0.0.1:34871
npm run check
npm run audit
npm run unicode
node scripts/project-screens.mjs
```

Stop the local server after testing. Verification outputs are ignored by Git.

### Refresh the trend snapshot

Run `npm run trends:refresh` from the repository root on a daily UTC schedule, then review the three JSON diffs and rebuild. Use `npm run trends:refresh -- --dry-run` to check sources without writing. Set GITHUB_TOKEN or GH_TOKEN for sufficient GitHub quota. Public access stops at the rate limit. Missing responses keep their previous values and check dates. A completely unsuccessful run leaves files unchanged and exits nonzero.

The job reads GitHub repository records, Hacker News Algolia stories and weekly Reddit posts in esp32, hardware and LocalLLaMA. Curate X and Product Hunt links manually in the community list. Use only explicit repository references and preserve partial dates. The scoring and rotation formulas are documented on /trends#signals. No star velocity is inferred from a single observation.
