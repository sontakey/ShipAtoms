# PCB Art Studio

The studio, marketplace and shared boards use the same designs and 3D renderer. The six steps are Start, Art, Style, Board & finish, Preview in 3D and Get it made. The mobile editor keeps the canvas above a Base UI drawer. Pick any step directly. Preview includes the light sweep, film and sharing controls.

Order opens the fab comparison from the desktop heading or the bottom right of the editor on phones. The collapsed drawer keeps that target next to the design name and save status. More holds layer inspection, board flip and reset. When space is tight it also holds zoom and history. Pinch and drag still work across the preview.

## Marketplace

`lib/pcb-art-studio/originals.ts` lists 20 ShipAtoms Originals. The five illustrations come from `engravings.ts`, the three landmarks from `landmarks.ts` and the 12 zodiac cards from approved KiCad jobs. The guide and its guest artists have no role in this inventory. `prints.ts` reads the physical specs from the editor presets. Each detail page links to `/tools/pcb-art-studio?starter=<slug>`. Opening a remix puts the previous local draft one Undo away.

The zodiac collection starts at Lunar New Year, February 6, 2027. Card 01 in the seasonal display is the red Fire Goat, printed series code SA-Z08. The countdown ends at midnight Central. All twelve designs are available to personalize. The sample edition number is for display. A fab makes the same number on each copy of a design. The site tracks no stock or reservations.

The landmark stills, videos and Gerbers come from the supplied ShipAtoms KiCad exports. Run `node --import tsx scripts/pcb-art-media.mjs <approved-source-directory>` with one folder named for each landmark. The script requires Sharp and ffmpeg, strips the black surround from the front view and prepares the WebP, social preview and silent fast-start MP4. It refuses to copy a ZIP with an unreviewed fingerprint. Keep the reviewed hashes in the model registry and each archive hash in the inventory.

The original Texas Capitol render and job file specify blue. The order panel calls out the matte black override. The other two landmark jobs specify black. Confirm the matte finish on the shop proof. For a landmark or zodiac card, an unchanged design downloads the original KiCad ZIP. Its design-rule result is supplied with the artwork. The browser checks the file hash, selected design and shop limits. It marks studio-only checks skipped. A studio remix exports new Gerbers on the 0.20 mm grid, so the finest lines can differ.

The gallery and details use CreativeWork and ImageObject structured data. A fab quote is separate from ShipAtoms. No Stripe integration is active.

### Adding a template

The catalog is `data/pcb-art-templates.json`. New designs with a supported outline and layer format need data and artwork only. Start with the matching catalog record. Choose a permanent lowercase ID. IDs, element names and slot names identify saved designs. Keep them stable.

1. Supply one folder per approved design. Use the folder ID for the KiCad project, `template.json` ID and Gerber ZIP prefix. Include `text-slot.json`, `build-report.json`, `drc-report.json`, the ZIP, the front render under `renders/` and a reader-facing `flat-back.png`. Keep source notes and work in progress outside the public directory.
2. Record the archive SHA-256, mask, finish, size in mm, name, summary and tone. Use `rounded` for a 63 × 88 mm card or `die-cut` for a closed polygon with optional circular hanging holes. Landmark records use `chamfer` and the existing sample number. Include the source rules, copper clearance and rear keepout when provided. The optional `feature` ranks 1 through 3 select the seasonal spread. Rank 1 supplies the marketplace social image.
3. Copy slot IDs, center, width, box, font size, example and maximum character count from the supplied slot file. Add a plain label, `front` or `back` side and `gold` or `ink` material. Coordinates start at the top left when reading that face. The studio mirrors the back once for production. `fixed_ink` reserves a copper-free maker mark. Entering a message replaces the sample within its band. Clearing the field restores the sample.
4. Map each element ID to a label, default and physical layer. Regions use millimetres. Use `bare` for light windows, `back` for rear artwork and `hole` for an optional cutout. For overlapping features, supply isolated variants or a grayscale PNG at five cells per mm in `file`. Pixel values 0 through 4 mean empty, covered copper, exposed metal, ink and bare glass. A plate supports up to 31 element IDs. The optional underlying film restores the base artwork when a feature is hidden.
5. Run the commands below against a reviewed folder set. Inspect the faces, cuts, back alignment, 3D and social images before recording hashes in the PCB Art Studio entry of `data/3d-models-registry.json`. The integrity check rejects orphaned layers, extra public files, stale social pages and changed hashes. Remove all associated files and links when withdrawing a template.

```sh
node --import tsx scripts/pcb-art-plates.mjs <approved-source-directory>
node --import tsx scripts/pcb-art-assets.mjs --editions
node --import tsx scripts/pcb-art-editions.mjs <approved-source-directory>
npm run verify:integrity
node --import tsx --test scripts/pcb-art-studio.test.ts
```

The importer checks the source and reports before publishing any ZIP. It plots the KiCad layers with Tracespace and samples them for editing. `data/pcb-art-plates.json` stores the compressed material and element values for each face. The two-sided preview, layer inspector, social card, worker and export all use these films. An empty center on the back can accommodate an external tag. No NFC hardware or LED is included.

### Event badge requests

`/pcb-art/event-badges` posts a quote request to `/api/pcb-art-event-badges`. The endpoint checks input length, date, email, quantity, rate limits and a honeypot. Only the production Vercel environment with a Resend key can send to hello@shipatoms.com. Set `NEWSLETTER_MODE=mock` for a local preview. Browser tests intercept this route. Unit tests stub the transport, including the production path. Never send a live request to test the form.

## Rendering

- The stage starts with a WebP. A nearby stage loads Three.js after first paint, with a longer delay on touch devices so the first scroll stays responsive. Data Saver and slow 2G connections wait for interaction. A touch preset also waits when reduced motion is on. A gallery tile holds a WebGL context only while active and visible.
- [Motion study](pcb-art-motion-reference.md) documents the sources, shot timing, lighting and limits of the measurements. The editor plays a single 4.8-second introduction. Cinematic starts a 12-second loop with pause, keyboard scrubbing and direct orbit takeover. Reduced motion skips the introduction and requires an explicit Play.
- `lib/pcb-art-studio/preview.worker.ts` prepares edited designs and transfers texture buffers. When a worker cannot run, the browser can compose the same board locally. Missing WebGL leaves the 2D layer viewer and export controls available.
- The interactive pass uses Three.js, a procedural studio panorama, AgX tone mapping and an adaptive pixel ratio. It pauses offscreen and while viewing layers. Capable desktops progressively accumulate 48 samples after the camera settles. Motion, zoom or an edit returns to the interactive pass. Reduced motion and touch devices skip the progressive pass.
- The MIT package `three-gpu-pathtracer@0.0.31` supplies the procedural environment. That version removed `WebGLPathTracer`, so the idle import uses the same package at 0.0.28 under the npm alias `three-gpu-pathtracer-webgl`. Both use the installed Three.js and BVH packages. Only the progressive pass uses a single specular lobe to avoid black pixels on Metal.
- The default social cards use real WebGL captures. For edited designs, a server-side CPU projection uses the same camera, layer grid, marks, openings and thickness. Sharp composites the board with the ShipAtoms mark and outlined local fonts. The browser's high-resolution PNG preserves the current camera angle.

Board lettering uses fixed-width outlines from IBM Plex Mono Bold (SIL Open Font License 1.1, copyright 2017 IBM Corp.). The static `/pcb-art/lettering-v2.json` resource contains only printable numeric contours. The browser requests it when a board has text. The server uses the same outlines and scan conversion for social cards. Keep the linked license in `public/fonts/IBM-Plex-Mono-LICENSE.txt` with the resource.

## Sharing and privacy

Ordinary settings links contain a versioned difference from a preset. Preserve the v2 defaults and field order when adding options, or create a new version. Legacy links and drafts remain readable. Local autosave uses `pcb-studio-v2`. Opening someone else's board leaves the existing draft alone until the visitor edits or chooses Remix.

A short link requires an explicit save. A settings snapshot uses a `d-` key. An uploaded image uses a `u-` key and includes up to 1000 by 1000 grayscale pixels. The server receives neither the original file nor its filename. Text, QR contents and the converted artwork are readable by anyone with the link. Links are immutable and unlisted. They are unsuitable for secrets. Shared pages include a noindex directive and use the main studio as their canonical URL.

On a local server the content-addressed snapshots live in `.cache/pcb-art-shares`. Keep that directory on persistent storage if using it outside development. Vercel disables filesystem snapshots. To enable durable hosted links, apply `supabase/migrations/202701010001_pcb_art_designs.sql` and set `PCB_ART_SHARES=supabase`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server. Never expose the service role to the browser. The app requires only select and insert access to this table. The API enforces a same-origin check, a 1,340,000-byte body limit and a per-instance burst limit. Use a shared rate limit at the hosting edge for a multi-instance deployment.

## Fabrication

The positive Gerber flashes follow a 0.20 mm grid. Mask layers represent openings. The back view mirrors the artwork for inspection. Plated header holes receive 1.8 mm pads and 2.0 mm mask openings. The six header positions have no electrical routing. The backlight is a simulation and requires a separate light source and suitable translucent stock.

Before download the export worker unpacks the ZIP and uses Tracespace to parse and plot the six films, router outline and Excellon file. It compares geometry and plating annotations to the current design. The included settings sheet describes the intended finish and substrate. Check mask registration, diagonal contacts, plating, slots, breakaway tabs, QR readability and material availability with the selected fabricator before ordering.

### Reading a fabrication report

The order panel checks the current board with the selected shop before enabling the download. Switching profiles invalidates the previous package. Changing margins or applying the purple OSH Park stack changes the design and can be undone. A board link includes those design changes. The recipient chooses their own shop.

Each result has a status and a reason. A missing, malformed or mismatched file blocks export. An unperformed check is marked skipped. A valid no-hole design still gets its empty drill file verified and the diameter test is skipped. If the worker or digest fails, the download remains disabled. Warnings call out registration, mask slivers and corner-only contacts for human review.

The checker reconstructs the six separate plotted films and compares them cell for cell, including the reverse side. It checks aperture size and location, slot geometry and drill plating per tool. It plots dense absolute flashes in bounded blocks with the original header and current aperture. The routed outer polygon is checked segment by segment and interior cuts are checked against their intended capsule radius, path length and area. Every printable letter and digit has its height measured in the exported ink. The back mark uses individual mirrored glyph boxes. The studio also checks for ink on openings or drill cuts. Reading fine decorative text baked into an uploaded image and physically scanning QR codes require a proof.

### Fabrication profiles

Limits were reviewed on 2027-01-01 for two-layer, 1 oz FR-4. The values in `lib/pcb-art-studio/fabricators.ts` include conservative studio choices. Widths and internal gaps use horizontal and vertical runs. Copper width, gap and annular ring must still meet the profile minimum after a 20 percent reduction. That allowance is a design choice based on published track tolerances. It does not predict a factory yield. Corner-only contacts can open and thin mask webs may disappear. Inspect them in the factory proof. Apply Wide margins to allow extra room at edges and cuts.

| Profile and sources | Rules and service assumptions |
| --- | --- |
| [PCBWay capabilities](https://www.pcbway.com/capabilities.html) | Standard 0.10 mm trace and space, 0.15 mm ink and 0.8 mm legend. The studio reserves 0.254 mm component rings and 0.30 mm from the routed edge. Confirm G85 slots with CAM. |
| [Elecrow regular PCB](https://www.elecrow.com/pcb-manufacturing.html) and [specification](https://www.elecrow.com/download/quote/PCB_Specification_FAQ.pdf) | 6 mil trace and space, 0.70 mm to the outline, 0.30 mm drills and 0.80 mm slots. The 0.25 mm IC dam guidance is advisory for decorative slivers. Use an outline cutout. |
| [JLCPCB rigid board capabilities](https://jlcpcb.com/capabilities/pcb-capabilities) | 0.10 mm trace and space, 1 mm lettering, 0.50 mm non-plated holes and 1 mm non-plated slots. Black or white needs a wider mask bridge. Use an outline cutout. Matte black needs confirmation. |
| [OSH Park two-layer service](https://docs.oshpark.com/services/two-layer/) and [drill slots](https://docs.oshpark.com/submitting-orders/slots/) | Purple, 1.6 mm, ENIG, three copies. 6 mil trace and space, 15 mil to the edge, 10 mil drill and 20 mil G85 slot. The thinner service uses a different copper weight. |

### Price estimates and upload

Zodiac originals use 0.127 mm copper lines and spacing. The 20 percent allowance leaves 0.1016 mm. PCBWay and JLCPCB accept 0.10 mm. Elecrow requires Advanced PCB at 3 mil. OSH Park needs 0.1524 mm and a redesigned plate. Changing the mask to purple cannot make this set eligible. These service choices follow the template into remixes, the exported order settings and the receipt.

The supplied tscircuit estimates use the December 22, 2026 JLCPCB table for one 1.6 mm ENIG design. Five cost an estimated $17.55 and 50 cost $54.04. Twelve separate designs cost $210.60 or $648.48 at those quantities. Confirm mask surcharges, shipping, duties and taxes. The order panel requests a quote for ten cards, a different stack or Elecrow Advanced. PCBWay shows its base rate before finish upgrades.

The panel compares five or ten boards. Its USD estimates use published starting prices reviewed January 1, 2027. [PCBWay](https://www.pcbway.com/) starts at $5 per ten. [Elecrow](https://www.elecrow.com/) starts at $1 per five. [JLCPCB](https://jlcpcb.com/) starts at $2 per five. We count full batches and multiply the starting rate by the enclosing area divided by 100 cm² if that area exceeds 100 cm². This is a budgeting assumption. A board longer than 100 mm needs a size-specific quote even if it covers less than 100 cm².

[OSH Park](https://oshpark.com/) uses $5 per square inch for three copies. The estimate uses the enclosing rectangle even for a coaster and rounds orders up to six or twelve. The published production times exclude delivery. Confirm the exact board, mask, finish, shipping, tax and delivery date with the shop before paying.

The order link starts a local download and opens the shop in a separate tab from the same click. Upload the ZIP yourself and match the settings in the quote. PCBWay opens its referral landing page. Elecrow goes through Awin. Both use `lib/merchant.ts`. JLCPCB opens its direct quote page without attribution. OSH Park has copyable settings only. No artwork or payment data goes to a shop automatically.

### Export history

The worker fingerprints the final nine-file ZIP with SHA-256. ZIP timestamps are fixed so equivalent jobs reproduce the same bytes. Each download records the real export time, selected profile, rule version, measurements, warnings, skipped checks, full hash and order settings in a separate JSON receipt. IndexedDB stores the receipt and ZIP bytes in one transaction. The reader still accepts older Blob entries. The history view rechecks the hash before downloading a saved file. The downloadable receipt survives browser storage failures if the user saves it when prompted. Clearing site data removes local history. Keep a separate copy of the receipt and the actual ordered ZIP. The fingerprint identifies the file and supplies no evidence of physical production or factory approval.

## Reproducing the evidence

Run these commands from the repository root. Use a local production server with filesystem snapshots for the workflow and upload checks. Those two checks write only test snapshots on that server. Run FPS and Lighthouse separately on an idle machine with hardware acceleration enabled.

```sh
node --import tsx --test scripts/pcb-art-studio.test.ts
npm run build
npm run start -- --hostname 127.0.0.1 --port 3598
```

For a before and after comparison, run the coverage script against each build with a different `PCB_EVIDENCE` directory. At 375 × 844 it samples pixel centers on the live canvas with motion off. It counts alpha values of at least 240 and excludes points covered by a control. Each result includes the viewport area and visible percentage.

In a second shell, run the checks below. The browser checks write evidence under `verification/pcb-art-v2/` or, for the motion checks, `verification/pcb-art-motion/`. The FPS probes count distinct frames with real WebGL draws on the main canvas. Use `--fps` for a five-second manual orbit after warmup, `--motion` for input, suspension and PNG checks, and `--motion-fps` for the automatic intro and at least one complete loop. Mobile uses Chromium touch emulation and fourfold CPU throttling.

```sh
node --import tsx scripts/pcb-art-marketplace.mjs
node --import tsx scripts/pcb-art-marketplace.mjs --webkit-handoffs
node --import tsx scripts/pcb-art-marketplace.mjs --editions
node --import tsx scripts/pcb-art-marketplace.mjs --webkit --editions
node scripts/pcb-art-mobile.mjs
node scripts/pcb-art-coverage.mjs
node --import tsx scripts/pcb-art-browser.mjs --gallery
node --import tsx scripts/pcb-art-browser.mjs --materials
node --import tsx scripts/pcb-art-browser.mjs --responsive
node --import tsx scripts/pcb-art-browser.mjs --workflow
node --import tsx scripts/pcb-art-browser.mjs --fabrication
node --import tsx scripts/pcb-art-browser.mjs --dense
node --import tsx scripts/pcb-art-browser.mjs --delivery
node --import tsx scripts/pcb-art-browser.mjs --upload
node --import tsx scripts/pcb-art-browser.mjs --storage
node --import tsx scripts/pcb-art-browser.mjs --meta
node --import tsx scripts/pcb-art-browser.mjs --fps
node --import tsx scripts/pcb-art-browser.mjs --motion
node --import tsx scripts/pcb-art-browser.mjs --motion-fps
node scripts/pcb-art-lighthouse.mjs
BASE=http://127.0.0.1:3598 node scripts/scenes.test.mjs
```

To rebuild the original five posters and three landmark sets, use `node --import tsx scripts/pcb-art-assets.mjs`. Use `--landmarks-only` for the three matte black WebGL poster sets or follow the template steps above for new editions. Inspect the responsive variants and each 1200 by 630 social card before updating the registry.
