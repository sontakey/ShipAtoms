# Real demos from X

Run from the ShipAtoms root after installing dependencies. Review each post and confirm that the named account published the demo. The importer validates normalized records offline and checks each MP4 with a range request and fetches missing or changed posters. It cannot verify authorship on its own.

1. Request tweet fields `attachments,author_id,created_at,public_metrics`, expansions `attachments.media_keys,author_id`, user fields `name,username,profile_image_url` and media fields `media_key,type,preview_image_url,duration_ms,width,height,variants`. Match the user by author ID and the video by media key. Skip photos and animated GIFs.
2. Prepare one JSON object or an array using [the existing records](../data/x-demos.json) as examples. Keep post IDs as strings. Copy the exact display name, username without @, avatar, timestamp, image URL, dimensions and media type. Use the original media width and height to derive orientation automatically. Filter variants to video/mp4 and sort by bit_rate. Copy the full HTTPS video.twimg.com URL nearest 360p into videoUrl, a distinct higher bitrate URL into videoFallbackUrl and the highest into videoHdUrl (optional). Round duration to seconds. Use the observed like and impression counts and UTC capture date. Skip incomplete records. The importer derives id, poster, url and creatorUrl and rejects conflicting values.
3. Write a short title and a complete summary that fits two lines at 320px. Use the optional detail field for a longer explanation for search. Check actual routes for categories, platforms and projects. Use body for the CAD directory. Use project or discovery slugs, or the lowercase owner--repo anchor for an AI collection card. Leave unsupported associations empty. Keep featured false for routine additions.
4. Run `node scripts/add-x-demo.mjs path/to/verified.json`. The last record per post ID wins. Commit the JSON and local JPEGs together after reviewing the diff, running `npm test` and checking /demos and matching pages in both themes. Never cache video files.

The homepage shows the first six featured entries in file order. Category strips preview three matches. Use the full directory for search and sorting. Views reflect the recorded snapshot. The original post remains accessible if inline playback fails.

## Reels feed (/reels and /reels/[id])

Every verified record in `data/x-demos.json` (without `unavailable: true`) automatically appears in the full-screen vertical Reels feed at `/reels` and receives its own shareable URL at `/reels/<postId>`.

### How the daily X discovery routine adds clips

1. Write a verified JSON object (or array) with these required fields:
   - `postId` (string digits), `creatorHandle` (no `@`), `creatorName`, `creatorAvatarUrl` (`pbs.twimg.com`), `sourcePosterUrl` (`pbs.twimg.com`)
   - `videoUrl` (HTTPS `video.twimg.com` MP4 nearest 360p-480p), `videoFallbackUrl` (distinct higher-bitrate MP4), optional `videoHdUrl`
   - `mediaType`: `"video"`, `title`, `summary`, optional `detail`
   - `durationSec`, `width`, `height`, `likes`, `views`, `postedAt` (ISO-8601 UTC datetime), `metricsCapturedAt` (`YYYY-MM-DD`), optional `addedAt` (`YYYY-MM-DD`)
   - `projects`, `categories`, `platforms` (arrays of verified ShipAtoms slugs; empty array if none)
2. Run `node scripts/add-x-demo.mjs path/to/verified.json`.
   - The script validates the MP4 headers, downloads and caches `public/demos/<postId>.jpg` (for Open Graph unfurls) and `public/demos/<postId>.webp` (720px max-width WebP for fast mobile Reels LCP), and sets `addedAt` to today's UTC date.
3. Commit `data/x-demos.json`, `public/demos/<postId>.jpg`, and `public/demos/<postId>.webp` to `main`.
   - Clips with `addedAt` or `postedAt` within the last 24 hours automatically display a subtle **New today** badge in `/reels`.
   - Both `/reels` and `/reels/[id]` use daily ISR (`revalidate = 86400`) and read `raw.githubusercontent.com/sontakey/ShipAtoms/main/data/x-demos.json` on Vercel runtime revalidation, so fresh clips surface even without a code deploy.


## Scaling to Hundreds and Thousands of Reels

### Ranking and Sort Modes

The `/reels` feed supports three sort modes via the top pill switch (and `?sort=newest` / `?sort=popular` query parameters):

- **For you (`hot`, default)**: Blends recency and engagement using a gravity time-decay score:
  - Weighted engagement: `popularity = likes + 2 * reposts + 1.5 * bookmarks + 0.01 * views`
  - Hot score: `(log10(1 + popularity) + 0.5 + featuredBonus) / (ageDays + 2)^0.65`
  - Fresh, high-engagement builds surface first; older viral hits remain competitive without burying today's builds.
- **Newest (`newest`)**: Sorted strictly by `postedAt` descending (tie-broken by `likes`).
- **Most popular (`popular`)**: Sorted strictly by weighted `popularity` descending.

### Pagination, Virtualization, and ISR

- **Initial SSR payload**: `/reels` and `/reels/[id]` server-render only the first 12 clips (`INITIAL_REELS_COUNT = 12`), keeping page HTML well under the 400 KB budget regardless of total clip count.
- **Paginated API**: `GET /api/reels?sort=hot|newest|popular&cursor=<offset>&limit=24` returns chunks with `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`. The client prefetches the next 24 clips when within 6 slides of the end and caches each sort tab in memory.
- **DOM Virtualization**: `ReelFeed` keeps stable scroll-snap slots for every loaded clip, mounts full slide DOM only within `[activeIndex - 3, activeIndex + 3]`, and mounts `<video>` elements only for `activeIndex` and `activeIndex + 1`.
- **Per-clip pages**: `generateStaticParams()` prebuilds only the top 36 hot clips; all other `/reels/<postId>` URLs render on-demand via ISR (`dynamicParams = true`, `revalidate = 86400`). All active clip URLs remain in `/sitemap/reels.xml`.

### Poster Strategy at Scale

- Curated local demos keep `/demos/<postId>.jpg` and `/demos/<postId>.webp` under `public/demos/`.
- Scaled backfill clips store X's native WebP thumbnail URL (`https://pbs.twimg.com/...?...format=webp&name=small`, typically 20-35 KB) directly in `poster` and the original JPEG URL in `sourcePosterUrl` (used for Open Graph unfurls). This avoids committing thousands of binary images to git while keeping LCP fast over X's CDN.

### Daily Growth and Metric Refresh

1. **Add new clips**: `node scripts/add-x-demo.mjs <verified.json>` (accepts optional `reposts`, `bookmarks`, and remote `pbs.twimg.com` WebP `poster` URLs).
2. **Refresh engagement metrics**: `node scripts/refresh-x-demos.mjs <metrics.json>` updates `likes`, `reposts`, `bookmarks`, `views`, and `metricsCapturedAt` in place.
3. **Resumable backfill queue**: `data/x-reels-backfill-queue.json` stores topic queries and pagination cursors so the daily X scan can continue scaling the catalog toward thousands without duplicating work.
