# Visual sources
Repository photos and preview URLs are indexed by slug in data/images.json. GitHub renders OpenGraph previews. Public website captures and blocked visits are recorded in data/captures.json. Vendor logos and vector conversions are documented in logos/SOURCES.md. All third-party artwork remains subject to its owner's terms.

Dev-kit artwork from Espressif documentation, retrieved 2026-12-26
board-0.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/_images/esp32-devkitc-v4-functional-overview.png
board-1.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/_images/esp32-s3-devkitc-1-v1.1-isometric.png
board-2.png https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32c3/_images/esp32-c3-devkitm-1-v1-isometric.png

ShipAtoms created the brand mark, 3D studio models, dot-matrix illustrations and diagrams for this build. Illustrations show concepts and are not dimensioned part drawings.
Switzer by Indian Type Foundry via Fontshare (https://www.fontshare.com/fonts/switzer), IBM Plex Mono via Fontsource.

- The homepage uses the four registered CAD surface bakes under models/bricks. See data/3d-models-registry.json for the exact M5Stack, NVIDIA and Pollen Robotics source files, attribution, licenses and comparison sheets. ShipAtoms created the voxel finish, screen expression, lighting and orbital transitions in lib/heroBricks.ts and lib/heroShaders.ts.
- hero/stackchan.webp and hero/stackchan-small.webp are transparent first frames rendered by scripts/motion/hero.mjs. The same renderer generated the 25.6 second day and night loops at 30 fps. scripts/motion/hero.py composites each theme for browsers without WebGL2 and encodes a silent H.264 MP4 and VP9 WebM.
- The seven environments under motion/sets are original ShipAtoms scenes built in scripts/motion/sets.py and rendered with Vork. The sets and the shared stills under motion/illustrations are registered in data/3d-models-registry.json. Signal paths, sensor readings, lighting and mechanisms are teaching illustrations. Each project page links to the underlying repository or README.
- ShipAtoms created the RuView room and MCP for Blender sculpture with Vork and Blender. See data/project-films.json for the source revisions and reviewed files.
