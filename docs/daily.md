# Daily five

Run one job per Chicago day from the repository root on a current checkout. No keys are needed. Install dependencies with `npm ci` on a fresh machine. The job writes the static edition, never publishes remotely or contacts a newsletter provider.

```sh
node scripts/daily.mjs
npm run verify:integrity && npm run check && npm test && npm run build && npm run unicode
git diff --check
git diff -- data/daily/editions.json
```

Review the diff before the normal release workflow. Only stage data/daily/editions.json for a routine refresh. No change means no release. A repeat run exits before fetching. To add more evidence before the current edition goes live, run the following and repeat the checks. It resamples all sources and may change the order. Never replace a released edition.

```sh
DAILY_INPUT=/absolute/path/to/research.json node scripts/daily.mjs --replace-today
```

For the first run of a day, omit the flag. Keep the input outside Git. Supply an object with an ISO observedAt timestamp and an items array. For each item give source (X, Reddit or Product Hunt), repo (exact owner/name), url (canonical HTTPS permalink without parameters), publishedAt, optional observedAt override and metrics (like_count, score or votes respectively). Use x.com, www.reddit.com or www.producthunt.com. Verify the original link and device association manually before importing. Never infer missing votes. Only public links, timestamps and counts are retained. The first edition also accepts X text matching the distinctive Stack-chan and xiaozhi-esp32 names. Imported counts are labeled separately.

Maintain data/daily/pool.json as reviewed tuples of repository, display name, device slug, description and experiment. Check the original README, catalog photo and project guide. A matching chip alone does not establish a complete build. Add new leads here after review. Keep anonymous GitHub limits in mind. GitHub public events can lag and the 100-event cap varies in time coverage. The seven-day count is a sample. The page explains scoring. Hacker News and Reddit check direct repository links in ESP32 results. Product Hunt feed entries are discovery leads. Check the availability log for partial failures. With fewer than five qualifying projects or a Chicago date change the script exits before replacing the file. Serialize jobs.

Run a local production server and check both pointer types before release.

```sh
npm run start -- --hostname 127.0.0.1 --port 3792
# In another terminal
BASE=http://127.0.0.1:3792 node scripts/scenes.test.mjs
BASE=http://127.0.0.1:3792 node scripts/daily-browser.mjs
```

See [Field Notes](newsletter.md) for local roundup drafts.
