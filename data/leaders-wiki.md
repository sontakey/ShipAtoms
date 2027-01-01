---
status: active
type: leaderboard
updated: 2027-01-01
tags: [vibe-manufacturing, shipatoms, leaders, benchmarks, daily]
---

# Category Leaders

Back to [[08-oss-and-business/Index|08 OSS and Business]] and [[Index|Wiki Home]]. Related: [[02-models-and-benchmarks/Index|02 Models and Benchmarks]], [[08-oss-and-business/Vibe-Manufacturing-Platform-Tracker|Vibe Manufacturing Platform Tracker]], [[03-pcb-and-schematics/Index|03 PCB and Schematics]], [[04-cad-and-enclosures/Index|04 CAD and Enclosures]], [[06-factory-mcps-and-apis/Index|06 Factory MCPs and APIs]].

Public board: [shipatoms.com/leaders](https://shipatoms.com/leaders). Data date: 2027-01-01. 7-day and 30-day star growth are still building; growth since December 28, 2026 is shown instead.

## Method

- Score = 35% momentum + 40% adoption + 25% quality, each scaled 0-100 within the category.
- Adoption: GitHub stars plus half of forks (log scale), blended with 7-day package downloads where recorded.
- Momentum: daily star growth rate over the available snapshot window, plus how recently the repo was pushed or released, plus X demo engagement where clips exist.
- Quality: maintenance freshness, a half-life decay on days since the last push and last release.
- Archived repos and repos with no push or release in 180 days are marked stale and excluded from leader positions.
- Boards are ranked on catalog adoption (projects and software guides listing the board) and X demo engagement, because boards are products without repositories.
- Closed-source tools are listed with the signals they lack and are not given a rank.
- Benchmark papers mostly score general AI models rather than catalog tools, so no benchmark score is mixed into the ranking.

## Today's number 1 per category

| Category | Leader | Score | Stars | Growth | Page |
|---|---|---:|---:|---:|---|
| AI PCB design and routing | KiCAD-MCP-Server | 91.4 | 4225 | 43 | [leaders/ai-pcb-design](https://shipatoms.com/leaders/ai-pcb-design) |
| AI schematic generators | tscircuit | 91 | 3274 | 18 | [leaders/ai-schematic-generators](https://shipatoms.com/leaders/ai-schematic-generators) |
| Text-to-CAD and AI CAD | sculta | 98.6 | 43472 | 2462 | [leaders/text-to-cad](https://shipatoms.com/leaders/text-to-cad) |
| CAD-as-code | SolidCraft | 99.9 | 23889 | 605 | [leaders/cad-as-code](https://shipatoms.com/leaders/cad-as-code) |
| PCB-as-code | tscircuit | 87.9 | 3274 | 18 | [leaders/pcb-as-code](https://shipatoms.com/leaders/pcb-as-code) |
| Fab and EDA MCP servers | KiCAD-MCP-Server | 96.8 | 4225 | 43 | [leaders/fab-mcps](https://shipatoms.com/leaders/fab-mcps) |
| Parts and BOM tools | KiKit | 72.7 | 2097 | 0 | [leaders/parts-bom](https://shipatoms.com/leaders/parts-bom) |
| AI hardware models and benchmarks | MuJoCo | 93 | 19500 | 144 | [leaders/hardware-benchmarks](https://shipatoms.com/leaders/hardware-benchmarks) |
| Boards and dev kits | M5Stack CoreS3 | 93.6 | n/a | n/a | [leaders/boards](https://shipatoms.com/leaders/boards) |
| Physical AI and robots | MuJoCo | 95.2 | 19500 | 144 | [leaders/physical-ai](https://shipatoms.com/leaders/physical-ai) |
| Open wearables | omi | 96 | 14303 | 28 | [leaders/open-wearables](https://shipatoms.com/leaders/open-wearables) |
| 3D printing tools | OrcaSlicer | 96.8 | 17178 | 65 | [leaders/3d-printing](https://shipatoms.com/leaders/3d-printing) |
| End-to-end prompt-to-hardware platforms | Kelvin | 90 | 1771 | 517 | [leaders/end-to-end](https://shipatoms.com/leaders/end-to-end) |

## Top 5 per category

### AI PCB design and routing

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiCAD-MCP-Server](https://github.com/mixelpixx/KiCAD-MCP-Server) | 91.4 | 4225 | 43 since 2026-12-28 | 2026-12-31 | active |
| 2 | [Kelvin](https://github.com/hridaya423/kelvin) | 89.1 | 1771 | 517 since 2026-12-28 | 2027-01-01 | active |
| 3 | [Freerouting](https://github.com/freerouting/freerouting) | 84.4 | 2455 | 19 since 2026-12-28 | 2026-12-31 | active |
| 4 | [Hardwire](https://github.com/Keven-Crick/hardwire) | 82.7 | 293 | 89 since 2026-12-30 | 2027-01-01 | active |
| 5 | [Backplane](https://github.com/BackplaneWorks/Backplane) | 80.2 | 1863 | building | 2027-01-01 | active |

Not ranked, missing GitHub signals: Quilter, DeepPCB, Flux.ai

### AI schematic generators

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [tscircuit](https://github.com/tscircuit/tscircuit) | 91 | 3274 | 18 since 2026-12-28 | 2026-12-31 | active |
| 2 | [SKiDL](https://github.com/devbisme/skidl) | 78.2 | 1772 | 5 since 2026-12-28 | 2027-01-01 | active |
| 3 | [atopile](https://github.com/atopile/atopile) | 71.8 | 4335 | 23 since 2026-12-28 | 2026-10-14 | active |
| 4 | [Diode pcb (Zener)](https://github.com/diodeinc/pcb) | 70 | 564 | 4 since 2026-12-28 | 2026-12-31 | active |
| 5 | [KiCad Pilot](https://github.com/Ssbullock/kicad-pilot) | 67.1 | 97 | 8 since 2026-12-28 | 2026-12-30 | active |

Excluded (stale or archived): circuit-synth (stale)

Not ranked, missing GitHub signals: Flux.ai, Circuit Mind, CELUS, CEDA Studio

### Text-to-CAD and AI CAD

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [sculta](https://github.com/wrong-nebula/sculta) | 98.6 | 43472 | 2462 since 2026-12-28 | 2026-12-29 | active |
| 2 | [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | 90.9 | 43015 | 903 since 2026-12-28 | 2026-12-29 | active |
| 3 | [SolidCraft](https://github.com/tangency-labs/solidcraft) | 84.9 | 23889 | 605 since 2026-12-28 | 2027-01-01 | active |
| 4 | [FreeCAD MCP](https://github.com/neka-nat/freecad-mcp) | 68.9 | 3964 | 50 since 2026-12-28 | 2026-12-24 | active |
| 5 | [Zoo (KittyCAD)](https://github.com/KittyCAD/modeling-app) | 60.8 | 1399 | 9 since 2026-12-28 | 2027-01-01 | active |

Not ranked, missing GitHub signals: MecAgent

### CAD-as-code

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [SolidCraft](https://github.com/tangency-labs/solidcraft) | 99.9 | 23889 | 605 since 2026-12-28 | 2027-01-01 | active |
| 2 | [build123d](https://github.com/build123d/build123d) | 80.2 | 4416 | 65 since 2026-12-28 | 2026-12-31 | active |
| 3 | [OpenSCAD](https://github.com/openscad/openscad) | 74.7 | 11095 | 56 since 2026-12-28 | 2027-01-01 | active |
| 4 | [CadQuery](https://github.com/CadQuery/cadquery) | 66.5 | 6538 | 48 since 2026-12-28 | 2026-12-21 | active |
| 5 | [BOSL2](https://github.com/BelfrySCAD/BOSL2) | 59.3 | 2536 | 7 since 2026-12-28 | 2026-12-18 | active |

Excluded (stale or archived): gridfinity-rebuilt-openscad (stale), cq-gridfinity (stale)

### PCB-as-code

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [tscircuit](https://github.com/tscircuit/tscircuit) | 87.9 | 3274 | 18 since 2026-12-28 | 2026-12-31 | active |
| 2 | [SKiDL](https://github.com/devbisme/skidl) | 75.6 | 1772 | 5 since 2026-12-28 | 2027-01-01 | active |
| 3 | [atopile](https://github.com/atopile/atopile) | 71.8 | 4335 | 23 since 2026-12-28 | 2026-10-14 | active |
| 4 | [Diode pcb (Zener)](https://github.com/diodeinc/pcb) | 64.3 | 564 | 4 since 2026-12-28 | 2026-12-31 | active |
| 5 | [JITX](https://github.com/JITx-Inc/jitx-skills) | 46.1 | 21 | building | 2027-01-01 | active |

Excluded (stale or archived): circuit-synth (stale)

### Fab and EDA MCP servers

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiCAD-MCP-Server](https://github.com/mixelpixx/KiCAD-MCP-Server) | 96.8 | 4225 | 43 since 2026-12-28 | 2026-12-31 | active |
| 2 | [Altium Monkey](https://github.com/wavenumber-eng/altium_monkey) | 89.7 | 280 | 4 since 2026-12-28 | 2026-12-30 | active |
| 3 | [Seeed Studio KiCad MCP](https://github.com/Seeed-Studio/kicad-mcp-server) | 76.4 | 257 | 1 since 2026-12-28 | 2026-12-29 | active |
| 4 | [pcbparts-mcp](https://github.com/Averyy/pcbparts-mcp) | 74.2 | 179 | building | 2027-01-01 | active |
| 5 | [HeyPCB MCP](https://github.com/HeyPCB/heypcb-mcp) | 72.5 | 133 | 6 since 2026-12-28 | 2026-12-21 | active |

Excluded (stale or archived): jlcpcb-parts-mcp (stale)

Not ranked, missing GitHub signals: JLCPCB, PCBWay, MacroFab, SendCutSend

### Parts and BOM tools

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiKit](https://github.com/yaqwsx/KiKit) | 72.7 | 2097 | 0 since 2026-12-28 | 2026-12-26 | active |
| 2 | [KiBot](https://github.com/INTI-CMNB/KiBot) | 70.3 | 774 | 1 since 2026-12-28 | 2026-12-28 | active |
| 3 | [jlcparts](https://github.com/yaqwsx/jlcparts) | 69.2 | 860 | 0 since 2026-12-28 | 2026-12-22 | active |
| 4 | [pcbparts-mcp](https://github.com/Averyy/pcbparts-mcp) | 67.5 | 179 | building | 2027-01-01 | active |
| 5 | [Partuno](https://github.com/JPMarhefka/Partuno) | 26.5 | 9 | 0 since 2026-12-28 | 2026-10-29 | active |

Excluded (stale or archived): easyeda2kicad.py (stale), digikey_mcp (stale), jlcpcb-parts-mcp (stale), mouser-search-mcp (stale)

### AI hardware models and benchmarks

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [MuJoCo](https://github.com/google-deepmind/mujoco) | 93 | 19500 | 144 since 2026-12-28 | 2026-12-31 | active |
| 2 | [LeRobot](https://github.com/huggingface/lerobot) | 92.1 | 29837 | 73 since 2026-12-28 | 2027-01-01 | active |
| 3 | [Isaac Lab](https://github.com/isaac-sim/IsaacLab) | 76.6 | 9022 | 37 since 2026-12-28 | 2027-01-01 | active |
| 4 | [openpi](https://github.com/Physical-Intelligence/openpi) | 48.8 | 15137 | 27 since 2026-12-28 | 2026-08-24 | active |
| 5 | [Isaac GR00T](https://github.com/NVIDIA/Isaac-GR00T) | 47.2 | 8560 | 16 since 2026-12-28 | 2026-12-08 | active |

Excluded (stale or archived): OpenVLA (stale), LIBERO (stale)

### Boards and dev kits

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | M5Stack CoreS3 | 93.6 | 26 catalog uses | building | n/a | active |
| 2 | Raspberry Pi Pico 2 | 87 | 11 catalog uses | building | n/a | active |
| 3 | Raspberry Pi Pico 2 W | 84.3 | 11 catalog uses | building | n/a | active |
| 4 | Espressif ESP32-DevKitC-V4-WROOM-32E | 82 | 63 catalog uses | building | n/a | active |
| 5 | Raspberry Pi Pico | 81.2 | 71 catalog uses | building | n/a | active |

### Physical AI and robots

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [MuJoCo](https://github.com/google-deepmind/mujoco) | 95.2 | 19500 | 144 since 2026-12-28 | 2026-12-31 | active |
| 2 | [LeRobot](https://github.com/huggingface/lerobot) | 93 | 29837 | 73 since 2026-12-28 | 2027-01-01 | active |
| 3 | [microduck](https://github.com/pollen-robotics/microduck) | 84.7 | 14824 | 75 since 2026-12-28 | 2026-12-31 | active |
| 4 | [SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100) | 63.6 | 8742 | 46 since 2026-12-28 | 2026-11-20 | active |
| 5 | [openpi](https://github.com/Physical-Intelligence/openpi) | 56.6 | 15137 | 27 since 2026-12-28 | 2026-08-24 | active |

Excluded (stale or archived): OpenVLA (stale), Open Duck Mini (stale)

### Open wearables

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [omi](https://github.com/BasedHardware/omi) | 96 | 14303 | 28 since 2026-12-28 | 2027-01-01 | active |
| 2 | [LOOP0](https://github.com/Het-Bhavsar/loop0) | 78.9 | 813 | 112 since 2026-12-28 | 2026-12-30 | active |
| 3 | [InfiniTime](https://github.com/InfiniTimeOrg/InfiniTime) | 72.5 | 3483 | building | 2026-12-30 | active |
| 4 | [ZSWatch](https://github.com/ZSWatch/ZSWatch) | 65.6 | 3496 | 3 since 2026-12-28 | 2026-11-26 | active |
| 5 | [OpenEarable 2](https://github.com/OpenEarable/open-earable-2) | 52.7 | 202 | 3 since 2026-12-30 | 2026-12-30 | active |

Excluded (stale or archived): Watchy (stale), Frame codebase (stale), BioAmp EXG Pill (stale), OpenBCI Ultracortex (stale)

### 3D printing tools

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) | 96.8 | 17178 | 65 since 2026-12-28 | 2027-01-01 | active |
| 2 | [Klipper](https://github.com/Klipper3d/klipper) | 84.3 | 12238 | 10 since 2026-12-28 | 2026-12-29 | active |
| 3 | [Bambu Studio](https://github.com/bambulab/BambuStudio) | 79.9 | 5564 | 26 since 2026-12-28 | 2027-01-01 | active |
| 4 | [Marlin](https://github.com/MarlinFirmware/Marlin) | 77.1 | 17719 | -2 since 2026-12-28 | 2027-01-01 | active |
| 5 | [PrusaSlicer](https://github.com/prusa3d/PrusaSlicer) | 72.9 | 9623 | 7 since 2026-12-28 | 2026-12-16 | active |

### End-to-end prompt-to-hardware platforms

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [Kelvin](https://github.com/hridaya423/kelvin) | 90 | 1771 | 517 since 2026-12-28 | 2027-01-01 | active |
| 2 | [Backplane](https://github.com/BackplaneWorks/Backplane) | 87.4 | 1863 | building | 2027-01-01 | active |
| 3 | [Hardwire](https://github.com/Keven-Crick/hardwire) | 67.8 | 293 | 89 since 2026-12-30 | 2027-01-01 | active |
| 4 | [Cherry Blossom](https://github.com/cherryblossomhq/pcb-editor) | 45 | 27 | building | 2026-12-26 | active |
| 5 | [HeyPCB](https://github.com/HeyPCB/heypcb-mcp) | 41 | 133 | 6 since 2026-12-28 | 2026-12-21 | active |

Not ranked, missing GitHub signals: Flux.ai

## Changes since the previous day

First edition; changes start tomorrow.
