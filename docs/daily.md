# Daily five

Run one job at a time in a current checkout. Use Chicago time and install dependencies with `npm ci` on a fresh machine. The two steps separate private discovery from public copy. Neither publishes remotely, schedules a job or sends mail.

## 1. Discover and review

```sh
node scripts/daily-discover.mjs
```

To include externally collected observations instead, run the following with an absolute file path outside the checkout.

```sh
DAILY_INPUT=/absolute/path/to/research.json node scripts/daily-discover.mjs
```

The JSON object has an items array. Each X item needs source set to X, a canonical x.com status URL without query parameters, ISO publishedAt and observedAt timestamps, metrics.like_count as an integer if known, and repo in owner/name form. The importer also accepts a top-level observedAt fallback, expanded GitHub URLs in links, or text containing a reviewed alias when there is no repo. Prefer an explicit repo, especially for roundups. A per-item timestamp takes priority. Verify the repository and check that the post really discusses it. Likes refer to the whole post. Do not infer missing counts.

For Reddit use source Reddit, a www.reddit.com comments permalink and metrics.score. For Product Hunt use source Product Hunt, a www.producthunt.com/products/slug URL and optional metrics.votes. Do not substitute a zero for a missing metric. A vote-free feed listing is evidence of visibility.

Review the ignored .cache/daily-leads.json file locally. Never commit it. Its checks list records successes and failures. Its leads array contains source, URL, title or excerpt, metric, dates, repository when available and a keyword review flag. Counts include overlaps between searches. To inspect the leading matches per source use the following.

```sh
node -e 'const {leads}=require("./.cache/daily-leads.json"); for(const source of new Set(leads.map(l=>l.source))) console.table(leads.filter(l=>l.source===source&&l.review).slice(0,15).map(({title,url,repo,metric})=>({title:title.slice(0,80),url,repo,metric})))'
```

The collector checks the whole project catalog, daily and weekly GitHub Trending, GitHub repository search, seven Hacker News queries, Product Hunt Atom and five Reddit communities with public RSS fallback. Search results and daily Trending are leads only. Public rate limits and feed caps can leave gaps. Respect unavailable sources. X is supplied separately.

Follow original project links, inspect documentation, verify the AI connection, check hardware claims and exclude ambiguous matches. To admit a new project, add an object to data/daily/pool.json using the existing examples. Provide repo, name, category, device slug or null, related internal URL, plain-English what and hack, and aliases (distinctive names only). Optional productHunt matches a feed slug. Optional guide links to the developer’s own documentation. If no exact device is supported, link a relevant category and leave device null. Project guides are linked automatically by repository. Never add raw posts, internal notes or guessed compatibility.

In addition to reviewed entries, the updater screens existing editorial profiles for AI and design tools, prioritizes repositories linked in discovery and rotates up to ten more through live verification each day. Keep the reviewed list within anonymous GitHub limits. Read all five generated experiments in context before release.

## 2. Generate and validate

```sh
node scripts/daily.mjs
npm run verify:integrity && npm run check && npm test && npm run build && npm run unicode
git diff --check
git diff -- data/daily
```

A repeat exits immediately. To re-rank an unpublished edition after refreshing discovery, run `node scripts/daily.mjs --replace-today` and repeat validation. Never replace a released edition. Discovery must be from today and under six hours old. The generator checks each repository, ranks evidence over the previous seven days and writes atomically. Fewer than five distinct qualifying projects, insufficient category diversity or a date rollover abort the update. Previous editions are preserved. Release only reviewed data changes via the normal Git workflow.

Each platform contributes its strongest qualifying observation once. Counted mentions earn one point, two at ten and three at fifty. Uncounted listings earn two. GitHub contributes one for a default branch commit or three for weekly Trending. No cumulative stars are used. Recent repeats score half. Prefer new picks after two repeats, allow at most two per category and favor a new source within one point for fifth place. Ties use source count then repository name. Check the public method and availability log at /trends/daily/YYYY-MM-DD. The archive links to /trends/daily/feed.xml with up to thirty editions.

```sh
npm run start -- --hostname 127.0.0.1 --port 3792
# In another terminal
BASE=http://127.0.0.1:3792 node scripts/scenes.test.mjs
BASE=http://127.0.0.1:3792 DAILY_SHOTS=/tmp/daily-shots node scripts/daily-browser.mjs
```

See [Field Notes](newsletter.md) for local roundup drafts.
