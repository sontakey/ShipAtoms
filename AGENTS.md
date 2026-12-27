# ShipAtoms mission and non-negotiable rules

ShipAtoms teaches hardware hacking. Lead with guides, resources, specifications, firmware and community builds. Keep the catalog linked and filterable. Never add Store navigation, shopping-first heroes, prominent purchase links or price CTAs. Put optional sourcing information after educational content in a collapsed section.

## Hardware models and images

Use an official open-source mesh with license and attribution or a verified state-of-the-art 3D model. Compare every real product side by side with official references from at least two angles. Save the reference under docs/model-verification and record source URLs, attribution, license, asset and reference SHA-256 hashes, date, angles and notes in data/3d-models-registry.json. Repeat review when assets change. Register abstract brand illustrations separately. Never ship speculative procedural product geometry or unverified AI-generated product photos. Use a verified official product photo when an accurate model is unavailable. Label photos as official hardware references.

Use light mode by default and support dark mode. No emojis in copy, UI or docs.

Before pushing, run npm run verify:integrity, npm run check, npm test, npm run build and npm run unicode. The integrity gate must pass on every build. Visual comparison remains a human review step.

## Page templates

Start with the closest page family. Keep data loading, metadata, structured data and URL state in the route or domain component. Share presentation through `components/PageKit.tsx` and `app/page-kit.css`. The kit works in server components and in existing client trees. Keep server-only imports out of it.

- For a section or category, use `CollectionPage` in `components/Content.tsx`. It supplies the directory rail when needed and reads the title and description through `Intro`. Use `Article` for guides, tools, comparisons, glossary entries and charts. Keep the existing source tables and interactive instruments.
- Use `PageHero` for a single illustrated heading and summary. Pass a scene key from `app/scene-assets.css` and optionally a portrait. The heading is built in. Use `DetailIntro` for a product, project or post with separate media. Pass context above the title and actions or a byline as children. Keep verified media and attribution in the domain component.
- Use `Breadcrumb` for the current location, `ShelfHeading` for a homepage section with an action, and `LinkSection` with `ReadingLink` for related reading. Supply existing fragment IDs. Downloads can use their own anchor inside the section.
- Use `Cards` for resource and project previews and `BenchGrid` for hardware and software. Pass comparison controls via the grid's actions prop. Use `Facts` for two-column specifications and `Table` for comparison matrices. Preserve unknown values and evidence rules at the call site.
- Use `SearchField` and `NoMatches` in filtered lists. Keep reset controls available when empty. Keep filter logic, URL synchronization and events local. Use `AccountPage` for newsletter status screens and keep account actions in the routes.
- Reuse the theme tokens and responsive scene assets. Keep base colors outside hover queries. Limit movement to motion-safe contexts. Check narrow reading columns as well as full-width layouts. Retain dedicated viewers, studio controls and Field Notes layouts where their interactions need them.

After building, run `node scripts/check-pages.mjs` to check every generated sitemap entry offline. With a local production server, run `BASE=http://127.0.0.1:PORT node scripts/scenes.test.mjs` for both pointer types, contrast, 404, filters, focus, artwork and responsive checks. Save optional screenshots outside the checkout via `SCENE_SHOTS`.
