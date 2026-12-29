# Visual sources
Repository photos and preview URLs are indexed by slug in data/images.json. GitHub renders OpenGraph previews. Public website captures and blocked visits are recorded in data/captures.json. Vendor logos and vector conversions are documented in logos/SOURCES.md. All third-party artwork remains subject to its owner's terms.

Dev-kit artwork from Espressif documentation, retrieved 2026-12-26
board-0.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/_images/esp32-devkitc-v4-functional-overview.png
board-1.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/_images/esp32-s3-devkitc-1-v1.1-isometric.png
board-2.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/_images/esp32-c3-devkitm-1-v1-isometric.png

ShipAtoms created the brand mark, 3D studio models, dot-matrix illustrations and diagrams for this build. Illustrations show concepts and are not dimensioned part drawings.
Switzer by Indian Type Foundry via Fontshare (https://www.fontshare.com/fonts/switzer), IBM Plex Mono via Fontsource.

- hero-bits.webp is the transparent opening frame of lib/heroBricks.ts at zero seconds, captured from the production canvas at 900 CSS pixels square and 1.65 pixel ratio. Both themes supply the backdrop separately.
- hero-loop-desktop.webm and hero-loop-mobile.webm are transparent VP9 loops of the lib/heroBricks.ts homepage animation, recorded frame by frame from the production canvas over one full 36 second cycle of the four devices at 20 fps and mapped into the square hero-bits.webp framing, then cropped to the animation bounds. The desktop loop is 1000 px wide at 20 fps, the mobile loop 720 px wide at 20 fps, both encoded in two passes. Both themes supply the backdrop separately.
- hero-loop-desktop.mp4 and hero-loop-mobile.mp4 are the same loops as H.264 fallbacks for Safari, which drops VP9 alpha, composited over the light theme backdrop color #f3f7f5.
