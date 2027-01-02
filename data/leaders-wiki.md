---
status: active
type: leaderboard
updated: 2027-01-02
tags: [vibe-manufacturing, shipatoms, leaders, benchmarks, daily]
---

# Category Leaders

Back to [[08-oss-and-business/Index|08 OSS and Business]] and [[Index|Wiki Home]]. Related: [[02-models-and-benchmarks/Index|02 Models and Benchmarks]], [[08-oss-and-business/Vibe-Manufacturing-Platform-Tracker|Vibe Manufacturing Platform Tracker]], [[03-pcb-and-schematics/Index|03 PCB and Schematics]], [[04-cad-and-enclosures/Index|04 CAD and Enclosures]], [[06-factory-mcps-and-apis/Index|06 Factory MCPs and APIs]].

Public board: [shipatoms.com/leaders](https://shipatoms.com/leaders). Data date: 2027-01-02. 7-day and 30-day star growth are still building; growth since December 28, 2026 is shown instead.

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
| AI PCB design and routing | KiCAD-MCP-Server | 92 | 4237 | 55 | [leaders/ai-pcb-design](https://shipatoms.com/leaders/ai-pcb-design) |
| AI schematic generators | tscircuit | 94.5 | 3292 | 36 | [leaders/ai-schematic-generators](https://shipatoms.com/leaders/ai-schematic-generators) |
| Text-to-CAD and AI CAD | sculta | 98.2 | 44100 | 3090 | [leaders/text-to-cad](https://shipatoms.com/leaders/text-to-cad) |
| CAD-as-code | SolidCraft | 99.9 | 23995 | 711 | [leaders/cad-as-code](https://shipatoms.com/leaders/cad-as-code) |
| PCB-as-code | tscircuit | 92.8 | 3292 | 36 | [leaders/pcb-as-code](https://shipatoms.com/leaders/pcb-as-code) |
| Fab and EDA MCP servers | KiCAD-MCP-Server | 96.4 | 4237 | 55 | [leaders/fab-mcps](https://shipatoms.com/leaders/fab-mcps) |
| Parts and BOM tools | KiKit | 85 | 2099 | 2 | [leaders/parts-bom](https://shipatoms.com/leaders/parts-bom) |
| AI hardware models and benchmarks | MuJoCo | 92.6 | 19515 | 159 | [leaders/hardware-benchmarks](https://shipatoms.com/leaders/hardware-benchmarks) |
| Boards and dev kits | M5Stack CoreS3 | 90.9 | n/a | n/a | [leaders/boards](https://shipatoms.com/leaders/boards) |
| Physical AI and robots | MuJoCo | 94.8 | 19515 | 159 | [leaders/physical-ai](https://shipatoms.com/leaders/physical-ai) |
| Open wearables | omi | 96.9 | 14312 | 37 | [leaders/open-wearables](https://shipatoms.com/leaders/open-wearables) |
| 3D printing tools | OrcaSlicer | 96.7 | 17188 | 75 | [leaders/3d-printing](https://shipatoms.com/leaders/3d-printing) |
| End-to-end prompt-to-hardware platforms | Kelvin | 89.9 | 1844 | 590 | [leaders/end-to-end](https://shipatoms.com/leaders/end-to-end) |

## Top 5 per category

### AI PCB design and routing

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiCAD-MCP-Server](https://github.com/mixelpixx/KiCAD-MCP-Server) | 92 | 4237 | 55 since 2026-12-28 | 2026-12-31 | active |
| 2 | [Kelvin](https://github.com/hridaya423/kelvin) | 89 | 1844 | 590 since 2026-12-28 | 2027-01-02 | active |
| 3 | [Backplane](https://github.com/BackplaneWorks/Backplane) | 86 | 1868 | 5 since 2027-01-01 | 2027-01-02 | active |
| 4 | [Freerouting](https://github.com/freerouting/freerouting) | 83.2 | 2458 | 22 since 2026-12-28 | 2026-12-31 | active |
| 5 | [Hardwire](https://github.com/Keven-Crick/hardwire) | 83.2 | 306 | 102 since 2026-12-30 | 2027-01-02 | active |

Not ranked, missing GitHub signals: Quilter, DeepPCB, Flux.ai

### AI schematic generators

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [tscircuit](https://github.com/tscircuit/tscircuit) | 94.5 | 3292 | 36 since 2026-12-28 | 2027-01-01 | active |
| 2 | [SKiDL](https://github.com/devbisme/skidl) | 79.1 | 1772 | 5 since 2026-12-28 | 2027-01-01 | active |
| 3 | [Diode pcb (Zener)](https://github.com/diodeinc/pcb) | 72.3 | 564 | 4 since 2026-12-28 | 2027-01-01 | active |
| 4 | [atopile](https://github.com/atopile/atopile) | 68.6 | 4341 | 29 since 2026-12-28 | 2026-10-14 | active |
| 5 | [KiCad Pilot](https://github.com/Ssbullock/kicad-pilot) | 67.6 | 97 | 8 since 2026-12-28 | 2026-12-30 | active |

Excluded (stale or archived): circuit-synth (stale)

Not ranked, missing GitHub signals: Flux.ai, Circuit Mind, CELUS, CEDA Studio

### Text-to-CAD and AI CAD

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [sculta](https://github.com/wrong-nebula/sculta) | 98.2 | 44100 | 3090 since 2026-12-28 | 2026-12-29 | active |
| 2 | [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | 90.7 | 43223 | 1111 since 2026-12-28 | 2026-12-29 | active |
| 3 | [SolidCraft](https://github.com/tangency-labs/solidcraft) | 85.6 | 23995 | 711 since 2026-12-28 | 2027-01-02 | active |
| 4 | [FreeCAD MCP](https://github.com/neka-nat/freecad-mcp) | 71.3 | 3979 | 65 since 2026-12-28 | 2027-01-02 | active |
| 5 | [Adam (CADAM)](https://github.com/Adam-CAD/CADAM) | 58.6 | 5577 | 17 since 2026-12-28 | 2026-12-22 | active |

Not ranked, missing GitHub signals: MecAgent

### CAD-as-code

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [SolidCraft](https://github.com/tangency-labs/solidcraft) | 99.9 | 23995 | 711 since 2026-12-28 | 2027-01-02 | active |
| 2 | [build123d](https://github.com/build123d/build123d) | 80.4 | 4438 | 87 since 2026-12-28 | 2027-01-02 | active |
| 3 | [OpenSCAD](https://github.com/openscad/openscad) | 71.6 | 11105 | 66 since 2026-12-28 | 2027-01-02 | active |
| 4 | [CadQuery](https://github.com/CadQuery/cadquery) | 69.2 | 6562 | 72 since 2026-12-28 | 2026-12-21 | active |
| 5 | [BOSL2](https://github.com/BelfrySCAD/BOSL2) | 62 | 2540 | 11 since 2026-12-28 | 2026-12-18 | active |

Excluded (stale or archived): gridfinity-rebuilt-openscad (stale), cq-gridfinity (stale)

### PCB-as-code

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [tscircuit](https://github.com/tscircuit/tscircuit) | 92.8 | 3292 | 36 since 2026-12-28 | 2027-01-01 | active |
| 2 | [SKiDL](https://github.com/devbisme/skidl) | 76.8 | 1772 | 5 since 2026-12-28 | 2027-01-01 | active |
| 3 | [atopile](https://github.com/atopile/atopile) | 67.6 | 4341 | 29 since 2026-12-28 | 2026-10-14 | active |
| 4 | [Diode pcb (Zener)](https://github.com/diodeinc/pcb) | 67.3 | 564 | 4 since 2026-12-28 | 2027-01-01 | active |
| 5 | [JITX](https://github.com/JITx-Inc/jitx-skills) | 37.5 | 21 | 0 since 2027-01-01 | 2027-01-01 | active |

Excluded (stale or archived): circuit-synth (stale)

### Fab and EDA MCP servers

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiCAD-MCP-Server](https://github.com/mixelpixx/KiCAD-MCP-Server) | 96.4 | 4237 | 55 since 2026-12-28 | 2026-12-31 | active |
| 2 | [Altium Monkey](https://github.com/wavenumber-eng/altium_monkey) | 88.2 | 281 | 5 since 2026-12-28 | 2026-12-30 | active |
| 3 | [Seeed Studio KiCad MCP](https://github.com/Seeed-Studio/kicad-mcp-server) | 76.9 | 257 | 1 since 2026-12-28 | 2026-12-29 | active |
| 4 | [HeyPCB MCP](https://github.com/HeyPCB/heypcb-mcp) | 71.1 | 133 | 6 since 2026-12-28 | 2026-12-21 | active |
| 5 | [OpenSCAD MCP Server](https://github.com/jhacksman/OpenSCAD-MCP-Server) | 69.9 | 236 | 4 since 2027-01-01 | 2026-11-17 | active |

Excluded (stale or archived): jlcpcb-parts-mcp (stale)

Not ranked, missing GitHub signals: JLCPCB, PCBWay, MacroFab, SendCutSend

### Parts and BOM tools

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [KiKit](https://github.com/yaqwsx/KiKit) | 85 | 2099 | 2 since 2026-12-28 | 2026-12-26 | active |
| 2 | [jlcparts](https://github.com/yaqwsx/jlcparts) | 67.6 | 860 | 0 since 2026-12-28 | 2026-12-22 | active |
| 3 | [KiBot](https://github.com/INTI-CMNB/KiBot) | 67.3 | 774 | 1 since 2026-12-28 | 2026-12-28 | active |
| 4 | [pcbparts-mcp](https://github.com/Averyy/pcbparts-mcp) | 62.8 | 179 | 0 since 2027-01-01 | 2027-01-02 | active |
| 5 | [Partuno](https://github.com/JPMarhefka/Partuno) | 25.2 | 9 | 0 since 2026-12-28 | 2026-10-29 | active |

Excluded (stale or archived): easyeda2kicad.py (stale), digikey_mcp (stale), jlcpcb-parts-mcp (stale), mouser-search-mcp (stale)

### AI hardware models and benchmarks

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [MuJoCo](https://github.com/google-deepmind/mujoco) | 92.6 | 19515 | 159 since 2026-12-28 | 2026-12-31 | active |
| 2 | [LeRobot](https://github.com/huggingface/lerobot) | 92.3 | 29847 | 83 since 2026-12-28 | 2027-01-02 | active |
| 3 | [Isaac Lab](https://github.com/isaac-sim/IsaacLab) | 77.4 | 9028 | 43 since 2026-12-28 | 2027-01-02 | active |
| 4 | [openpi](https://github.com/Physical-Intelligence/openpi) | 50 | 15141 | 31 since 2026-12-28 | 2026-08-24 | active |
| 5 | [Isaac GR00T](https://github.com/NVIDIA/Isaac-GR00T) | 48.7 | 8561 | 17 since 2026-12-28 | 2026-12-08 | active |

Excluded (stale or archived): OpenVLA (stale), LIBERO (stale)

### Boards and dev kits

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | M5Stack CoreS3 | 90.9 | 26 catalog uses | building | n/a | active |
| 2 | Raspberry Pi Pico 2 | 87 | 11 catalog uses | building | n/a | active |
| 3 | Raspberry Pi Pico 2 W | 84.3 | 11 catalog uses | building | n/a | active |
| 4 | Espressif ESP32-DevKitC-V4-WROOM-32E | 82 | 64 catalog uses | building | n/a | active |
| 5 | Raspberry Pi Pico | 81.2 | 71 catalog uses | building | n/a | active |

### Physical AI and robots

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [MuJoCo](https://github.com/google-deepmind/mujoco) | 94.8 | 19515 | 159 since 2026-12-28 | 2026-12-31 | active |
| 2 | [LeRobot](https://github.com/huggingface/lerobot) | 92.9 | 29847 | 83 since 2026-12-28 | 2027-01-02 | active |
| 3 | [microduck](https://github.com/pollen-robotics/microduck) | 84.3 | 14841 | 92 since 2026-12-28 | 2026-12-31 | active |
| 4 | [SO-ARM100](https://github.com/TheRobotStudio/SO-ARM100) | 63.3 | 8756 | 60 since 2026-12-28 | 2026-11-20 | active |
| 5 | [openpi](https://github.com/Physical-Intelligence/openpi) | 56.5 | 15141 | 31 since 2026-12-28 | 2026-08-24 | active |

Excluded (stale or archived): OpenVLA (stale), Open Duck Mini (stale)

### Open wearables

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [omi](https://github.com/BasedHardware/omi) | 96.9 | 14312 | 37 since 2026-12-28 | 2027-01-02 | active |
| 2 | [LOOP0](https://github.com/Het-Bhavsar/loop0) | 78.4 | 826 | 125 since 2026-12-28 | 2026-12-30 | active |
| 3 | [ZSWatch](https://github.com/ZSWatch/ZSWatch) | 75.5 | 3496 | 3 since 2026-12-28 | 2027-01-01 | active |
| 4 | [InfiniTime](https://github.com/InfiniTimeOrg/InfiniTime) | 62.3 | 3483 | 0 since 2027-01-01 | 2026-12-30 | active |
| 5 | [OpenEarable 2](https://github.com/OpenEarable/open-earable-2) | 53.1 | 202 | 3 since 2026-12-30 | 2026-12-30 | active |

Excluded (stale or archived): Watchy (stale), Frame codebase (stale), BioAmp EXG Pill (stale), OpenBCI Ultracortex (stale)

### 3D printing tools

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) | 96.7 | 17188 | 75 since 2026-12-28 | 2027-01-02 | active |
| 2 | [Klipper](https://github.com/Klipper3d/klipper) | 84.4 | 12243 | 15 since 2026-12-28 | 2026-12-29 | active |
| 3 | [Marlin](https://github.com/MarlinFirmware/Marlin) | 80.2 | 17724 | 3 since 2026-12-28 | 2027-01-02 | active |
| 4 | [Bambu Studio](https://github.com/bambulab/BambuStudio) | 77.9 | 5571 | 33 since 2026-12-28 | 2027-01-01 | active |
| 5 | [OctoPrint](https://github.com/OctoPrint/OctoPrint) | 75.1 | 9287 | 8 since 2026-12-28 | 2027-01-01 | active |

### End-to-end prompt-to-hardware platforms

| Rank | Name | Score | Stars | 7d growth | Last push | Status |
|---:|---|---:|---:|---:|---|---|
| 1 | [Kelvin](https://github.com/hridaya423/kelvin) | 89.9 | 1844 | 590 since 2026-12-28 | 2027-01-02 | active |
| 2 | [Backplane](https://github.com/BackplaneWorks/Backplane) | 87.8 | 1868 | 5 since 2027-01-01 | 2027-01-02 | active |
| 3 | [Hardwire](https://github.com/Keven-Crick/hardwire) | 73.9 | 306 | 102 since 2026-12-30 | 2027-01-02 | active |
| 4 | [HeyPCB](https://github.com/HeyPCB/heypcb-mcp) | 46.8 | 133 | 6 since 2026-12-28 | 2026-12-21 | active |
| 5 | [Cherry Blossom](https://github.com/cherryblossomhq/pcb-editor) | 32.4 | 27 | 0 since 2027-01-01 | 2026-12-26 | active |

Not ranked, missing GitHub signals: Flux.ai

## Changes since the previous day

- AI PCB design and routing: up - Backplane at #3
- Fab and EDA MCP servers: up - OpenSCAD MCP Server at #5
- Fab and EDA MCP servers: down - pcbparts-mcp at #6
- Fab and EDA MCP servers: down - Copper KiCad MCP at #8
- Physical AI and robots: up - StackChan at #6
- 3D printing tools: up - Mainsail at #7
