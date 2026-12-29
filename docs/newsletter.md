# ShipAtoms Field Notes

## Routes and placements

The public landing page at /newsletter, /newsletter/archive and every /newsletter/issues/[slug] entry share the newsletter sitemap. Add new issues at the top of lib/newsletter/issues.ts. Keep the dated slug stable, check each project against the catalog and test every link before publishing. Confirmed, unsubscribed and preferences pages are excluded from indexing. Confirmation offers the project CSV and Markdown tools guide. These are public downloads.

The main layout adds an inline card after page content unless a dedicated form or status page already exists. This covers home, directory, catalog, project, product, software, collection, platform, device and showcase pages, blog, trends, pinouts, flash and MCP. The footer keeps its navigation link and shows a signup above its links when separated from the inline placement by other homepage content.

NEWSLETTER_PROMPTS=1 enables a desktop dialog or nonmodal mobile sheet outside /newsletter. Triggers are 35 focused seconds after scrolling, or after at least 10 engaged seconds when scrolling past 55% or leaving the top on desktop. The prompt skips crawlers and subscribers, appears once per session and stays dismissed for 30 days after closing or submitting. Visible forms suppress prompts. The existing confirmation cookie shows an already-subscribed view with an alternate-address option. API responses remain neutral. Decorative CSS motion pauses offscreen or in hidden tabs and respects reduced motion. Form and prompt events use eventHit without email addresses or tokens.

## Resend production

Use NEWSLETTER_MODE=production on Vercel production builds and functions. Leave SUPABASE_URL unset for database-free operation. Configure RESEND_API_KEY, NEWSLETTER_FROM, NEWSLETTER_POSTAL_ADDRESS, RESEND_NEWSLETTER_SEGMENT_ID, RESEND_NEWSLETTER_TOPIC_ID, RESEND_WEBHOOK_SECRET and two independent random secrets NEWSLETTER_IP_SECRET and NEWSLETTER_SIGNING_SECRET (32 bytes each encoded as hex). Use a verified sender and a public topic defaulting to opt_out. Only enable Turnstile by configuring both NEXT_PUBLIC_TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY and rebuilding. Previews fail closed.

Only https://shipatoms.com may submit JSON. Rolling limits of 20 per IP and 5 per email per hour use hashed keys in instance memory. Cold starts and separate workers do not share counts. Use upstream rate controls for a global guarantee. The confirmation and unsubscribe URLs contain signed, readable email data. Keep query strings out of logs and analytics. Stateless confirmation links are reusable for 48 hours, including after a later opt-out. Unsubscribe links do not expire. Rotating the signing key invalidates both. For strict one-time links use the optional Supabase migration and service role.

Confirmation creates the contact in the segment or adds an existing contact and explicitly patches the Field Notes topic to opt_in. Global suppression is respected. GET and one-click POST unsubscribe change only this topic. Configure Svix-signed Resend events at /api/resend/webhook for email.sent, email.delivered, email.bounced and email.complained. Bounces and complaints opt recipients out. Monitor Resend for failures and delivery counts.

## Weekly workflow

1. In a secure production environment with the above variables and VERCEL=1, VERCEL_ENV=production and NODE_ENV=production, run node scripts/newsletter/draft.mjs. It proposes a digest from the catalog and blog using the UTC Monday slug.
2. Edit both html and text in .newsletter-issues/draft.json to match the public issue. Check facts, links, sender, postal address and the literal {{{RESEND_UNSUBSCRIBE_URL}}} in both versions. Run node scripts/newsletter/send.mjs without flags and inspect .newsletter-issues/preview.html. For an offline copy run NEWSLETTER_MODE=mock VERCEL_ENV=preview node scripts/newsletter/send.mjs --test.
3. Publish the matching archive entry and verify it on shipatoms.com. Check Resend for an existing broadcast by slug. After editorial approval replace YYYY-MM-DD with the reviewed draft date and run the following once.

```sh
node scripts/newsletter/send.mjs --send --confirm=field-notes-YYYY-MM-DD
```

The broadcast sends immediately to the configured segment and topic. Stateless mode has no durable duplicate-send lock. Check Resend before retrying any timeout.

## Local verification

Use a clean shell without provider credentials. Start the mock build in one terminal.

```sh
npm ci
export NEWSLETTER_MODE=mock NEWSLETTER_PROMPTS=1 RESEND_WEBHOOK_SECRET=whsec_dGVzdC1vbmx5
npm run check && npm run build
npm run start -- --hostname 127.0.0.1 --port 3348
```

In another terminal run the following. Mock messages and state stay in ignored .newsletter-* directories. The failure suite intercepts provider calls.

```sh
node scripts/newsletter/test.mjs
node scripts/newsletter/failures.mjs
BASE=http://127.0.0.1:3348 npm run verify
npm run unicode
node scripts/newsletter/launch-shots.mjs
```

## Daily five draft

Run `node scripts/newsletter/draft.mjs --daily` locally without credentials. This overwrites the ignored draft.json and draft.html in .newsletter-issues. It compares all picks across the last seven Chicago calendar days, keeps each repository’s strongest appearance and selects up to five distinct projects. Ties favor higher edition placement, then recency. Each entry includes an experiment and a link to its dated evidence. An empty week aborts before writing. Set DAILY_END=YYYY-MM-DD for a specific window. The issue slug still uses the current UTC Monday. Review coverage, claims and links before editing. This command only writes local files. See [Daily five](daily.md).

## Subscriber email design

The personal Resend account uses fieldnotes@shipatoms.com. Keep the real postal address in NEWSLETTER_POSTAL_ADDRESS. The shared renderer in lib/newsletter/mail.mjs produces HTML and plain text for confirmation and weekly drafts. Successful confirmation also sends a welcome message with a personal referral link and the public [Build-Guide Pack](https://shipatoms.com/newsletter/pack). The unsubscribe receipt remains preview-only.

The shared signup form reads ref from the current URL. The server validates the HMAC, ignores self-referrals and carries the code in the signed confirmation token in stateless mode. Resend receives the opaque referrer ID as a welcome email tag. The confirmation page and welcome message show the new subscriber’s own link. Signing key rotation invalidates old referral links. A failed welcome delivery leaves the subscription confirmed. The welcome request uses an idempotency key per confirmation token. No referral ledger or reward tracking is required.

The email PNGs contain just the mark from the live ink and lockup SVGs. The wordmark is live text so it survives blocked images. Both themes use the same 967 by 818 crop of the supplied mailbox illustration in public/images/newsletter/email-mailbox.jpg. Publish the assets before using new drafts. Check the absolute shipatoms.com URLs, light and dark appearance, blocked images, 48-hour notice and both links with local fixtures before release. Never put a real subscriber token in a screenshot.


Both draft modes also write email-ready JPEGs into public/images/newsletter. They use existing article artwork and project images, preferring the device identified by the daily editors or a board explicitly linked to the project in the catalog. Captions name the pictured hardware. Each image appears at most once per issue. Review the matches, verify image permissions and publish new JPEGs alongside the site before sending. If a product lacks an image, add a verified source before featuring it. The draft never downloads images or sends email.

## Field Notes scene layers

DispatchScene uses theme-specific WebP layers and SVG orbits. The post images retain the full mailbox, robot and plane from modal.webp and night-modal.webp. The email keeps email-mailbox.jpg. Bench and joint layers come from inline.webp and night-inline.webp with a separate pivot for each theme. No WebGL context is needed. Keep the static composition intact for reduced motion. The delivery steps and latest-issue links on the landing page use the shared archive data.

Run `BASE=http://127.0.0.1:3348 node scripts/newsletter/signup-ui.mjs` against the local mock build. It intercepts signup POSTs in Chrome and checks feedback, retry, focus and the returning subscriber state at four widths.

Run `BASE=http://127.0.0.1:3348 node scripts/newsletter/placements.mjs` with prompts enabled to verify the article dialog, dismissal, animation frames and reduced motion on the guides and homepage cards. Set SIGNUP_SHOTS to a directory to keep the captures. Mount NewsletterPrompts alongside the footer because article pages hide the footer signup container.

## Editorial placements

Daily five, news, weekly rankings and project guides end with InlineNotes. It uses the content source and links to the latest published issue. The layout hides both the default tail and the footer signup on these routes. Check for one visible form and a working sample link at phone and desktop widths in both themes. The landing page uses one hero signup, the newest issue as its sample and a dated list from lib/newsletter/issues.ts. Keep starter file downloads on the confirmation page and the Build-Guide Pack in the welcome message.
