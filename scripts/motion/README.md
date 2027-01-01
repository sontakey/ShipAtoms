# ShipAtoms motion studio

## Add a project

Follow the [catalog workflow](../../README.md#project-evidence-and-author-map). During static generation, [motionFor](../../lib/projectMotion.ts) builds the project's `#animation` section. Both detail templates use [ProjectMotion](../../components/ProjectMotion.tsx). Normal site builds need no render job, GPU, account or API key.

- A reviewed film takes priority while the repository and revision match [the source index](../../data/sources.json). A changed pin immediately selects an illustration. The report lists films needing another review.
- The [shot list](../../lib/motionStory.ts) pairs one of seven Vork environments with two to four animated actions. The project summary, category, capabilities, profile and source files supply the evidence. Voice projects use their [reviewed README and processing label](../../data/voice.json). For example, a satellite receiver can get a sky map, satellite pass and ground stations. An earphone can show four distinct sensor readings. An entry without a matching topic gets its name encoded as UTF-8 bytes.
- [Canvas artwork](../../lib/motionArt.ts) adds animated paths, moving light and text to one shared WebP set. The entry determines the shapes and timing. The signal values are illustrative. Real product images, credits and dedicated viewers stay in their usual places.
- The lead film or generated illustration plays silently once 40% of its area is visible. The only playback control is a small pause or resume button available on hover, focus and touch. Playback stops offscreen and in hidden tabs. Reduced motion and data saver start on a still and wait for an explicit request to play. JavaScript-free pages have a film poster or a shared subject illustration.

Run commands from the repository root. Use Node 24 for the optional artwork tools and the Playwright version in the lockfile.

```sh
npm ci
npm run motion:gallery
npx playwright install chromium
npm run motion:report
npm run motion:check
npm run verify:integrity
npm run check
npm test
npm run build
npm run unicode
npm start -- -H 127.0.0.1 -p 34871
```

Open `verification/motion/watch.html` locally to browse every animation without starting a server. The gallery embeds the VP9 films, the site player and the project data. Rebuild it after catalog changes. To start on a particular entry, run `npm run motion:gallery -- meshtastic--firmware` with its slug.

The report reads the dated trend snapshot. It shows total GitHub stars and the gain over the available short window separately, along with subjects, shot sequences and sets. The artwork check renders every scene in Chromium with captions disabled. It checks for duplicate imagery, visible movement and loop closure. The production build checks for one animation per project, the required media and the absence of editor controls.

In a second shell, exercise a local production server. Use the project page with `#animation` to jump straight to the player.

```sh
export BASE=http://127.0.0.1:34871
MOTION_SHOTS=.cache/motion/screens npm run motion:browser
node scripts/motion/accents.mjs
npm run gpu
node scripts/scenes.test.mjs
npm run access
```

Both motion tests use Chromium by default. For all engines, run `npx playwright install chromium firefox webkit` and set `BROWSERS=chromium,firefox,webkit`. You can set `CHROMIUM_EXECUTABLE_PATH`, `FIREFOX_EXECUTABLE_PATH` or `WEBKIT_EXECUTABLE_PATH` for local builds. The wider site scene and accessibility tests use the Chrome channel. Check both themes at 320, 390, 768, 1024 and 1440 pixels. Review framing, controls and the official lead alongside the animation.

## Export a film

The optional local studio uses Python 3.12, FFmpeg with libx264 and libvpx-vp9, and ffprobe. The full [requirements](requirements.txt) include CAD readers. A copy of a reviewed MP4 only needs Python. A fresh illustration export also needs NumPy, Pillow and Playwright Chromium.

```sh
python3.12 -m venv .cache/motion/studio
. .cache/motion/studio/bin/activate
python -m pip install -r scripts/motion/requirements.txt
python -m unittest scripts.motion.test_studio -v
python -m scripts.motion verify
python -m scripts.motion export ruvnet--ruview verification/motion/ruview.mp4
python -m scripts.motion export 78--xiaozhi-esp32 verification/motion/xiaozhi.mp4
```

Choose a new path outside `public`. A current film is copied after checking its hash. Other entries use the same frame function as the site at 1440 × 810 and 30 fps. Exports are silent H.264 MP4s. The drawing tool works offline and samples exact timestamps. It never records a live browser tab.

## Rebuild the homepage

The opening screen runs a 25.6-second loop. [The shot clock](../../lib/construction.ts) assigns each device a 6.4-second interval. A worker expands the four verified [surface files](../../public/models/bricks) and samples 16,384 particles. The [shaders](../../lib/heroShaders.ts) release them from the surface, gather them into an orbit and attach them to the next piece of hardware. The [homepage layout](../../components/hero.css) places the navigation, centered headline and links over the full viewport. The camera fits the space between the navigation and headline. On narrow displays it moves closer to the upright robots and eases back for the wider Jetson board and the four transitions. Both the WebGL renderer and the fallback video use the same shot clock. The viewport has its own stream of particles, drawn in the background pass. The preview remains still for readers who prefer reduced motion.

Use an empty destination for each pass. The offline tools use Node 24, Playwright Chromium with WebGL2, and the Python video tools described above.

```sh
node scripts/motion/hero.mjs review .cache/motion/hero-review
node scripts/motion/hero.mjs render .cache/motion/hero-render
python -m scripts.motion.hero .cache/motion/hero-render
```

Review `angles.jpg` against the official references, then check `cycle.jpg` and the actual page in both themes. The review pass also writes `field.webp`, the alpha mask that extends the fallback beyond the square film. Check the mask behind the header, headline and device link in both themes. Save the page and angle comparisons under `docs/model-verification`. The render pass writes two opening WebPs and 768 transparent frames per theme. The encoder composites daylight and night backgrounds, checks the splice and outputs a silent MP4 and WebM for each theme. Inspect those files on the page with WebGL disabled. Update `public/hero` and the `construction` comparison and asset hashes in the registry only after review. See the [hardware review rules](../../AGENTS.md) before changing the device list or meshes.

## Rebuild the footer

The [Blender scene](../footer-cast.py) pairs the 528 tiles of the ceramic ring with the ShipAtoms mark. The orange tile travels to the core first and returns last. The scene checks every pose including the unencoded endpoint for clipping, jumps and loop closure. Use Blender 5.3 and a fresh output directory for each run. Add `--optix` after the destination on a supported GPU.

```sh
blender -b --factory-startup --python-exit-code 1 -P scripts/footer-cast.py -- .cache/motion/footer-study --draft --frames 0 60 120 150 222 277 299
blender -b --factory-startup --python-exit-code 1 -P scripts/footer-cast.py -- .cache/motion/footer
python -m scripts.motion.footer .cache/motion/footer
```

The [encoder](footer.py) takes 300 transparent 1152 × 800 PNGs. It writes a transparent poster and ten-second silent films at 30 fps, in MP4 and WebM for two themes and two sizes. Keep its pool colors and edge margins aligned with [the footer styles](../../components/Footer.module.css). Review `footer-cast-review.webp` and watch the loop in both themes. Check the isolated orange tile, the three loose bits in the mark, the floating shadow and the return to frame zero.

Copy reviewed files from `output/` into `public/brand/` and the review sheet into `docs/model-verification/`. Update the review date, notes and SHA-256 digests in the `footer-cast` entry of [the registry](../../data/3d-models-registry.json). Leave the PNGs outside public assets. Run the build checks and the browser commands above.

Open [the footer](https://shipatoms.com/#footer-animation) to see the published loop. [FooterCast](../../components/FooterCast.tsx) keeps the poster in the server HTML. Once a quarter of the artwork is in view, it selects one film for the current theme and display width. The logo, tool diagrams, calculator illustrations and save feedback use short CSS animations. Their resting states work with reduced motion.

## Rebuild the authored scenes

Install [Vork](https://github.com/voyager-so/vork) with a compatible GPU and run `vork setup` first. The ring scene also needs Blender. Tested with Vork 0.9.10 and Blender 5.3.0. Executables can be selected with `SHIPATOMS_VORK`, `SHIPATOMS_BLENDER`, `SHIPATOMS_FFMPEG` and `SHIPATOMS_FFPROBE`. The studio also recognizes FFmpeg and ffprobe in `~/.local/lib/vork/vork-media`.

```sh
python -m scripts.motion render ruvnet--ruview
python -m scripts.motion render ahujasid--mcp-for-blender
```

RuView uses a Vork room, a walking point cloud with planted feet and a simulated signal. The waveform is illustrative. MCP for Blender builds one mesh in Blender and animates 24 instances in Vork. The edits are scripted locally, with no connection to a live MCP session. Both use deterministic motion. [Physika](https://github.com/voyager-so/physika) can bake physics for future scenes that need it. These two scenes need no physics bake.

Each render gets a fresh directory in `.cache/motion`. Inspect the Vork reports, the contact sheet and the movies in its `output` directory. Play the loop through the seam. Check titles, contrast, clipping, motion, lighting, claim accuracy, the poster and source attribution before updating public assets.

For an existing approved abstract film, copy only `product.mp4`, `product.webm` and `poster.webp` into `public/motion/<slug>/` after review. Copy the matching repository, revision and file hashes from `output/review.json` to [project-films.json](../../data/project-films.json). Check the description and update the review date. New original scenes also need an entry in the [art registry](../../data/3d-models-registry.json), a matching approved module in [the integrity gate](../verify-integrity.mjs) and a render branch in [the CLI](__main__.py). Rerun verification. Unregistered media and mismatched hashes fail the build.

## Review the project illustrations

To change an environment, use [the Vork set generator](sets.py). Add `--only sky home` to limit the render, or `--draft` for lower sample counts. The full render uses 2560 × 1440 frames and saves a 1440 × 810 WebP plus a small proof per set. Check the signal contacts on the rendered surfaces before approving changes. Copy approved WebPs into `public/motion/sets/` and update the hashes and review date under `project-sets` in the registry.

The illustration review command takes an optional slug to render one frame from every shot of that project. With no slug, it renders samples for each subject. The posters command draws neutral shared stills. Inspect all changed subjects, copy approved WebPs into `public/motion/illustrations/` and update their SHA-256 values under `project-illustrations` in the art registry.

```sh
python -m scripts.motion.sets .cache/motion/sets
node scripts/motion/illustrate.mjs review .cache/motion/samples
node scripts/motion/illustrate.mjs review .cache/motion/earphone openearable--open-earable-2
node scripts/motion/illustrate.mjs posters .cache/motion/posters
sha256sum .cache/motion/posters/*.webp
```

## Study an assembly locally

The [example recipe](box-study.json) uses [Espressif's enclosure CAD](https://github.com/espressif/esp-box/tree/aae1b7a6d193d968cf53e42f291a60c4ca1c622c/hardware/esp32_s3_box_3_shell) through the existing registered ESP32-S3-BOX-3 model. Espressif Systems supplies the case geometry under [Apache 2.0](../../public/models/showcase/LICENSE.txt). ShipAtoms assembled and shaded it and approximated the glass and inactive display. Electronics, fasteners and the dock are omitted. The order is illustrative. Keep this study local.

```sh
python -m scripts.motion inspect public/models/showcase/espressif-esp32-s3-box-3.glb
python -m scripts.motion cad scripts/motion/box-study.json
```

For your own model, put a recipe beside trusted STEP, STP, STL, 3MF or untextured GLB files in a private working directory. List files in the order used by `inspect`. Use `{"file":"case.step"}` for a local file or `{"registered":"espressif-esp32-s3-box-3"}` to check and load a registered product. Record the source, license, modifications and attribution.

1. Inspect part numbers, units, alignment and colors. STL coordinates are interpreted in millimetres. Optional per-model `rotation` applies XYZ degrees before the `offset` in millimetres. Set perpendicular `right` and `up` axes such as `x` and `z`. Use a minus sign to reverse an axis.
2. Group zero-based part numbers into ordered `steps` from the base outward. Each part must appear exactly once. Each step supplies `parts`, `label`, `title` and `instruction`. Optional `spacing` sets separation as a fraction of the longest assembled dimension.
3. Run `cad` on the recipe. One group produces a rotating study. Multiple groups add a labeled exploded still, step images and a captioned assembly movie. Review motion paths, clearance, readability and the actual assembly sequence. The studio does not infer fit, fastening or safety.

Nothing here publishes a product model. Follow the [hardware review rules](../../AGENTS.md) for any new depiction. Compare the exact revision from every required angle, retain the official reference, document the side-by-side page review and preserve the license. Keep uncertain geometry outside public serving.
