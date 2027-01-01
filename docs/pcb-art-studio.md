# PCB Art Studio

The studio and shared boards use the same editor. Five original illustrations live in `lib/pcb-art-studio/engravings.ts`. They describe artwork, not commercial hardware. The artwork and board outline feed the layer viewer, 3D scene, social cards and fabrication export.

## Rendering

- The stage starts with a WebP. A nearby desktop stage loads Three.js after the first paint. On touch devices a preset waits for interaction. A gallery tile holds a WebGL context only while active and visible.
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

## Reproducing the evidence

Run these commands from the repository root. Use a local production server with filesystem snapshots for the workflow and upload checks. Those two checks write only test snapshots on that server. Run FPS and Lighthouse separately on an idle machine with hardware acceleration enabled.

```sh
node --import tsx --test scripts/pcb-art-studio.test.ts
npm run build
npm run start -- --hostname 127.0.0.1 --port 3598
```

In a second shell, run the checks below. The scripts write evidence under `verification/pcb-art-v2/`. The FPS probe counts frames with real WebGL draw calls during a five-second orbit after warmup. Mobile uses Chromium touch emulation and fourfold CPU throttling.

```sh
node --import tsx scripts/pcb-art-browser.mjs --gallery
node --import tsx scripts/pcb-art-browser.mjs --materials
node --import tsx scripts/pcb-art-browser.mjs --responsive
node --import tsx scripts/pcb-art-browser.mjs --workflow
node --import tsx scripts/pcb-art-browser.mjs --upload
node --import tsx scripts/pcb-art-browser.mjs --storage
node --import tsx scripts/pcb-art-browser.mjs --meta
node --import tsx scripts/pcb-art-browser.mjs --fps
node scripts/pcb-art-lighthouse.mjs
BASE=http://127.0.0.1:3598 node scripts/scenes.test.mjs
```

To rebuild the posters and social cards, use `node --import tsx scripts/pcb-art-assets.mjs`. Inspect all five plates, the responsive variants and each 1200 by 630 social card. Record the reviewed SHA-256 values and date in the PCB Art Studio entry of `data/3d-models-registry.json` before running `npm run verify:integrity`.
