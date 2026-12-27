# ShipAtoms mission and non-negotiable rules

ShipAtoms teaches hardware hacking. Lead with guides, resources, specifications, firmware and community builds. Keep the catalog linked and filterable. Never add Store navigation, shopping-first heroes, prominent purchase links or price CTAs. Put optional sourcing information after educational content in a collapsed section.

## Hardware models and images

Use an official open-source mesh with license and attribution or a verified state-of-the-art 3D model. Compare every real product side by side with official references from at least two angles. Save the reference under docs/model-verification and record source URLs, attribution, license, asset and reference SHA-256 hashes, date, angles and notes in data/3d-models-registry.json. Repeat review when assets change. Register abstract brand illustrations separately. Never ship speculative procedural product geometry or unverified AI-generated product photos. Use a verified official product photo when an accurate model is unavailable. Label photos as official hardware references.

Use light mode by default and support dark mode. No emojis in copy, UI or docs.

Before pushing, run npm run verify:integrity, npm run check, npm test, npm run build and npm run unicode. The integrity gate must pass on every build. Visual comparison remains a human review step.
