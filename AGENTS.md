# ShipAtoms mission and non-negotiable rules

ShipAtoms teaches hardware hacking. Lead with guides, resources, specifications, firmware and community builds. Keep the catalog linked and filterable. Never add Store navigation, shopping-first heroes, prominent purchase links or price CTAs. Put optional sourcing information after educational content in a collapsed section.

## Hardware models and images

Always show beautiful verified official images of the actual products wherever products or hardware platforms are shown. Check the model against the manufacturer, record the source and verify visible, unclipped imagery on mobile and desktop in both themes. Never substitute a generic device. Use official logos and real photographs, renders or screenshots from the project repository on shared cards, with consistent daylight and mint grid backgrounds. Record sources, review every asset and label compatible hardware when it is not the pictured project. Never infer a specific board from a brand or chip alone.

Use an official open-source mesh with license and attribution or a verified state-of-the-art 3D model. Compare every real product side by side with official references from at least two angles. Save the reference under docs/model-verification and record source URLs, attribution, license, asset and reference SHA-256 hashes, date, angles and notes in data/3d-models-registry.json. Repeat review when assets change. Register abstract brand illustrations separately. Never ship speculative procedural product geometry or unverified AI-generated product photos. Use a verified official product photo when an accurate model is unavailable. Label photos as official hardware references.

Before publishing any new or changed 3D product model, save and visually inspect a side-by-side image of the actual rendered live-style page at its default viewing angle and the official product photo. Check logos, screen graphics, colors, geometry and framing. Also inspect front, three-quarter, side and back views. If any detail is inaccurate, use the official photo and keep the model out of public serving.

Use light mode by default and support dark mode. No emojis in copy, UI or docs.

Before pushing, run npm run verify:integrity, npm run check, npm test, npm run build and npm run unicode. The integrity gate must pass on every build. Visual comparison remains a human review step.

## Page templates

Every new public page must use the closest shared template and one shared introduction. Use `SectionNav` immediately after the hero for sibling destinations and local jump links. Keep the links in source order and allow horizontal scrolling on phones. Use the `details` slot of `PageHero` for profile metadata and actions.

The only dedicated introductions are the interactive homepage, `/showcase`, `/microduck`, the Field Notes landing page and issue covers. The newsletter archive uses `PageHero`. Off-index newsletter account routes use `AccountPage`. Keep custom instruments inside the shared layout. Document and test any new exception before changing the build guard.

Keep data loading, metadata, structured data and URL state in the route or domain component. Share presentation through `components/PageKit.tsx`, `components/LibraryKit.tsx` and `components/Filters.tsx`. Their styles live in `app/page-kit.css` and `app/library.css`. The kit works in server components and in existing client trees. Keep server-only imports out of it.

- For a section or category, use `CollectionPage` in `components/Content.tsx`. It supplies the directory rail when needed and reads the title and description through `Intro`. Use `Article` for guides, tools, comparisons, glossary entries and charts. Keep the existing source tables and interactive instruments.
- Use `PageHero` for a single illustrated heading and summary. Pass a scene key from `app/scene-assets.css` and optionally a portrait. The heading is built in. Use `DetailIntro` for a product, project or post with separate media. Pass context above the title and actions or a byline as children. Keep verified media and attribution in the domain component.
- Render one `Breadcrumb` per page. Use `SectionHeading` for headings with optional counts and actions, `ShelfHeading` for homepage shelves and `LinkSection` for a group with a fragment ID.
- Use `DetailLayout` for a main column with an optional aside. Keep learning content first in source order. Group supporting information in `Panel`, use `Specs` for label/value pairs, `Table` for matrices and `Questions` for FAQs. Keep unknown values and evidence rules at the call site.
- Use `CardGrid` with an array of destinations for related reading, downloads and collections. It renders one `ResourceCard` link per item. Use compact mode in narrow columns. Pass verified photos via `image` and decorative scenes via `art`. Use `LearningCTA` for a single suggested next step.
- Keep `Cards` for resource and project previews with `PreviewLabel` for data-derived hints. Use `BenchGrid` for hardware and software with comparison controls supplied via its actions prop.
- Compose `FilterBar` with `SearchField`, `FilterChips` and `FilterSelect`. Connect `NoMatches` to the same reset handler. Keep filtering, URL synchronization and events local. Use `AccountPage` for newsletter status screens and keep account actions in the routes.
- Reuse the theme tokens and responsive scene assets. Keep base colors outside hover queries. Limit movement to motion-safe contexts. Check narrow reading columns as well as full-width layouts. Retain dedicated viewers, studio controls and Field Notes layouts where their interactions need them.

`npm run build` runs `scripts/check-pages.mjs` offline. It checks sitemap uniqueness, canonical URLs, one H1, shared introductions, internal links and the 404 title. Include new public pages in the sitemap and reuse a shared introduction. The checker reads standard output and adapter route caches. Never bypass these checks in hosted builds. With a local production server, run `BASE=http://127.0.0.1:PORT node scripts/scenes.test.mjs` for both pointer types, contrast, 404, filters, focus, artwork and responsive checks. Save optional screenshots outside the checkout via `SCENE_SHOTS`.
