# ShipAtoms mission and non-negotiable rules

ShipAtoms teaches hardware hacking. Lead with guides, resources, specifications, firmware and community builds. Keep the catalog linked and filterable. Never add Store navigation, shopping-first heroes, prominent purchase links or price CTAs. Put optional sourcing information after educational content in a collapsed section.

One exception: direct checkout for ShipAtoms' own PCB art. Only files in `app/pcb-art/checkout/` may show a cart, prices or "Add to cart", and they render only when `NEXT_PUBLIC_CHECKOUT_ENABLED` is `"true"`. Place them after a design's specs, never in a hero or the navigation. `scripts/verify-integrity.mjs` enforces the path and `scripts/integrity.test.ts` tests it. See docs/pcb-art-checkout.md.

## Copy style

Every current and future page uses short, scannable, plain copy in a human voice. Follow docs/copy-style.md. The key rules:

- Lead with education. Say what the reader needs to know or do first.
- Keep paragraphs to two to four sentences and never more than 60 words.
- Use plain words, concrete verbs and real numbers. Cut filler, hedging and marketing puffery.
- No AI tells such as delve, seamless, elevate, unleash, game-changer or "not just X but Y". No em dashes. No emojis.
- Keep every credit, source link, dated price and safety step when you shorten copy.

`npm run check` enforces this with scripts/copy-style.mjs. Any violation fails the check; there is no baseline. The only exceptions are the narrow VERBATIM (exact third-party quotes and titles) and NOT_RENDERED (records no page shows) lists in that script, documented in docs/copy-style.md. Don't add to them for ShipAtoms' own copy.

## Hardware models and images

Always show beautiful verified official images of the actual products wherever products or hardware platforms are shown. Check the model against the manufacturer, record the source and verify visible, unclipped imagery on mobile and desktop in both themes. Never substitute a generic device. Use official logos and real photographs, renders or screenshots from the project repository on shared cards, with consistent daylight and mint grid backgrounds. Record sources, review every asset and label compatible hardware when it is not the pictured project. Never infer a specific board from a brand or chip alone.

Use an official open-source mesh with license and attribution or a verified state-of-the-art 3D model. Compare every real product side by side with official references from at least two angles. Save the reference under docs/model-verification and record source URLs, attribution, license, asset and reference SHA-256 hashes, date, angles and notes in data/3d-models-registry.json. Repeat review when assets change. Register abstract brand illustrations separately. Never ship speculative procedural product geometry or unverified AI-generated product photos. Use a verified official product photo when an accurate model is unavailable. Label photos as official hardware references.

Before publishing any new or changed 3D product model, save and visually inspect a side-by-side image of the actual rendered live-style page at its default viewing angle and the official product photo. Check logos, screen graphics, colors, geometry and framing. Also inspect front, three-quarter, side and back views. If any detail is inaccurate, use the official photo and keep the model out of public serving.

Use light mode by default and support dark mode. No emojis in copy, UI or docs.

Before pushing, run npm run verify:integrity, npm run check, npm test, npm run build and npm run unicode. The integrity gate must pass on every build. Visual comparison remains a human review step.

## Page templates

Every new public page must use the closest shared template and one shared introduction. Use `SectionNav` for sibling destinations and short navigation rails. On long detail pages use `ReadingLayout` for the outline. Keep the links in source order and allow horizontal scrolling on phones. Use the `details` slot of `PageHero` for profile metadata and actions.

The only dedicated introductions are the interactive homepage, `/showcase`, `/microduck`, the Field Notes landing page and issue covers. The newsletter archive uses `PageHero`. Off-index newsletter account routes use `AccountPage`. Keep custom instruments inside the shared layout. Document and test any new exception before changing the build guard.

Keep data loading, metadata, structured data and URL state in the route or domain component. Share presentation through `components/PageKit.tsx`, `components/LibraryKit.tsx` and `components/Filters.tsx`. Their styles live in `app/page-kit.css` and `app/library.css`. The kit works in server components and in existing client trees. Keep server-only imports out of it.

- For a section or category, use `CollectionPage` in `components/Content.tsx`. It supplies the directory rail when needed and reads the title and description through `Intro`. Use `Article` for guides, tools, comparisons, glossary entries and charts. Keep the existing source tables and interactive instruments.
- Use `PageHero` for a single illustrated directory heading and summary. Pass a scene key from `app/scene-assets.css` and optionally a portrait. The heading is built in. Use `DetailIntro` for a product, project or post with separate media. Pass context above the title and actions or a byline as children. Keep verified media and attribution in the domain component.
- Render one `Breadcrumb` per page. Use `SectionHeading` for headings with optional counts and actions, `ShelfHeading` for homepage shelves and `LinkSection` for a group with a fragment ID.
- Use `DetailLayout` for a main column with an optional aside. Keep learning content first in source order. Group supporting information in `Panel`, use `Specs` for label/value pairs, `Table` for matrices and `Questions` for FAQs. Keep unknown values and evidence rules at the call site.
- Use `CardGrid` with an array of destinations for related reading, downloads and collections. It renders one `ResourceCard` link per item. Use compact mode in narrow columns. Pass verified photos via `image` and decorative scenes via `art`. Use `LearningCTA` for a single suggested next step.
- Keep `Cards` for resource and project previews with `PreviewLabel` for data-derived hints. Use `BenchGrid` for hardware and software with comparison controls supplied via its actions prop.
- Compose `FilterBar` with `SearchField`, `FilterChips` and `FilterSelect`. Connect `NoMatches` to the same reset handler. Keep filtering, URL synchronization and events local. Use `AccountPage` for newsletter status screens and keep account actions in the routes.
- Reuse the theme tokens and responsive scene assets. Keep base colors outside hover queries. Limit movement to motion-safe contexts. Check narrow reading columns as well as full-width layouts. Retain dedicated viewers, studio controls and Field Notes layouts where their interactions need them.

`npm run build` runs `scripts/check-pages.mjs` offline. It checks sitemap uniqueness, canonical URLs, one H1, shared introductions, internal links and the 404 title. Include new public pages in the sitemap and reuse a shared introduction. The checker reads standard output and adapter route caches. Never bypass these checks in hosted builds. With a local production server, run `BASE=http://127.0.0.1:PORT node scripts/scenes.test.mjs` for both pointer types, contrast, 404, filters, focus, artwork and responsive checks. Save optional screenshots outside the checkout via `SCENE_SHOTS`.

## Shared browsing controls

Use `SectionNav` from `components/PageKit.tsx` for sibling collections and jump links. Its `SectionRail` keeps real links in the HTML, supports horizontal scrolling and adds previous and next buttons when needed. For small groups such as Daily five editions and starter builds, use `<SectionNav wrap>` to keep each link fully visible without arrows. Use `CollectionNav` for the catalog and collections. It puts All and useful siblings first, then the current collection. Set `aria-current="page"` on the current link.

Use `FilterBar` from `components/Filters.tsx` for directories. Pass a descriptive label, the total matching count before pagination, an optional plural noun and a reset handler. Pass a controlled `SearchField` from PageKit as the search slot with term and clearSearch. Use a short Search placeholder and a specific accessible label. Pass a `FilterSelect` as the sort slot. Supply each facet as a direct `FilterSelect` child with a unique label, value, options and onSelect. A placeholder sets the empty value as the default. Without a placeholder the first option is the default. Pass counts keyed by option value using `facetCounts` on rows matching every other facet and the query.

Pass optional help with a label and body for an expandable guide beside the result count. Use presets for named combinations of filters inside the sheet. The toolbar owns the modal sheet, searchable option groups, keyboard focus, scroll lock, `ActiveFilters` and `ResultCount`. Use `NoMatches` with the same reset action when no rows match. Use `FilterChips` for a single short choice list. Keep actual matching, images and ranking in the directory. Use `useBrowseState` for flat URL keys, or preserve an existing route codec for aliases and numeric sort values. Replace history while typing and push discrete choices. Test shared links, reload, Back and Forward.

Styles live in `app/browse.css`. The integrity check runs `scripts/browse-guard.mjs` during verification and builds. Use the shared components instead of custom search inputs, selects, result summaries and navigation rows. Document and test any exception for a non-browsing instrument. Check 320px, 390px and desktop in both themes, including open filters, keyboard dismissal, active chips, empty results and overflow.
## ShipAtoms page shell

Use Navigation and Footer once in the root layout. The skip link targets main-content. FooterGroup keeps links in the server HTML and collapses each link group on small screens.

Use Breadcrumb from PageKit above PageHero, with an optional [href, label] parent. CollectionPage and Article already provide this through Intro. Use DetailIntro for independent lead media. Keep the route title concise and put source, date and count metadata in details. Use SectionNav for sibling destinations and jump links, and CollectionNav for collections. The rail manages its own overflow arrows. Keep anchors in source order.

Use ActionLink from ShellKit for navigation or downloads and ActionButton for commands. Both accept primary and native attributes. Set type="submit" explicitly in forms. ChoiceStrip is a labelled group of mutually exclusive pressed buttons for instrument modes. Keep search and facets in FilterBar.

Use Cards for projects and CardGrid with ResourceCard for related material. Use HardwareThumb for small hardware link previews and ResourcePhoto for wide or square card media. Pair decorative media with visible link text. Pass verified repository or manufacturer assets and retain MediaCredit. Omit an unverified image. Preserve the dedicated interactive viewer and wearable media components.

Use app/shell.css for shared surface and motion changes. Run npm run verify:integrity and npm test for the markup guard. Check narrow screens with populated search, the start and end of rails, footer disclosure, keyboard focus, both themes and reduced motion.

### Detail pages and cards

Use `app/tokens.css` as the source of light and dark colors, spacing, radii, borders, shadows, container and type sizes. Use Switzer for prose and headings and IBM Plex Mono for labels, with tabular figures for data. Keep prose near `--measure` (68ch) while letting tables and instruments use the reading column. Use the shared 4px steps, responsive `--page-inset` and `--gutter`. Check 320, 390, 768, 1024 and 1440px in both themes.

Use `PageHero detail` for text or reference media. It delegates to `DetailIntro` in PageKit. Use `DetailIntro` directly for a repository, byline, facts or custom media. Supply one `RepositoryOwner` in context and a concise, unique accessible title. Only pass verified label/value pairs to `facts`. Put one primary and at most two secondary ShellKit actions in `lead-actions`. Move other links to resources or related reading. Omit missing media. Use server-only `Photo priority` for a local lead image with intrinsic dimensions, caption and original link. Keep logo, portrait, reference and landscape treatments distinct. Use `thumbnailProps` for available variants, reserve space and lazy-load secondary media.

Use the same reading structure across projects, software, hardware, platforms, collections, comparisons, guides, flash pages, lessons and editorial pages. Group project links into overview, requirements, build or flash, troubleshooting where available, resources, related builds and credits. Retain fragment IDs on subsections, including inside native `details.supplement`. Keep setup, safety and primary instructions visible. Keep sourcing collapsed after the learning material. Group Connections by actual shared device, chip or collection. Use the server-rendered `CardPreview` in ReadingKit for long lists and `compact` for secondary links. Keep every destination in the HTML. Use `app/card-art.css` for media, wrapping, focus and motion-safe card states.

### Reading pages

Use ReadingLayout from components/ReadingKit.tsx for articles, guides and project details. Pass ordered [section ID, label] pairs for rendered sections only. Keep existing fragment IDs stable. ReadingNav shares one list between the sticky desktop outline and mobile disclosure. Place sibling SectionNav links at the end when an outline is present. Use ReadingLayout browse for a full-width collection grid. On projects, pass neighboring builds and compatible hardware to Connections for grouping and deduplication. Keep badge and share controls together in Credits. The production page check validates those targets in server HTML.

Use CodeBlock with raw text and a language or context label for copyable examples. Use Table with stackOnMobile for comparisons and prose tables, and keep dense measurement grids horizontally scrollable. ReadingLinks uses the shared card library and its media credits. Add reviewed guide examples in lib/reading.ts. Derive compatible devices from packBoards.
