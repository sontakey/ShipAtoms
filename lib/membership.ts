import { platforms } from "./platforms";

// Match hardware named in the pinned README or build configuration. A project
// can use a host from one family and an expansion board from another.
const references: Record<string, string[]> = {
  arduino: ["slvdev--esp32-ai", "fredlcore--bsb-lan", "maverick1982--esp32-nut"],
  waveshare: [
    "openai--openai-live-esp32",
    "amcchord--m5tab-macintosh",
    "espkvm--espkvm",
    "melihkoray--phosphor",
    "puritysb--agentdeck",
    "koosoli--esphomedesigner",
    "bdring--fluidnc",
  ],
  "raspberry-pi": [
    "fabplane--vaio-p-boards",
    "fabplane--ps1-memory-card-usb",
    "seemoo-lab--openhaystack",
    "hybridgroup--go-haystack",
    "hardcoreerik--orcsdr",
    "koosoli--esphomedesigner",
    "adolanium--hermes-gadget-sdk",
    "attermann--microreticulum",
    "charleslotto--klipper-mcp",
    "frameos--frameos",
    "lfpoulain--cornelius",
    "maziggy--bambuddy",
    "octoprint--octoprint",
    "oleost--visionstate",
    "oliverbravery--printguard",
    "prusa3d--prusa-link",
    "rat-os--ratos",
    "ricardoquesada--bluepad32",
    "arksine--moonraker",
    "waveshareteam--pico_epaper_code",
    "waveshareteam--pico_captouch_epaper",
    "waveshareteam--it8951-epaper",
    "waveshareteam--ugv_rpi",
    "waveshareteam--wm8960-audio-hat",
  ],
  "seeed-studio": [
    "fabplane--open-stream-pad",
    "keven-crick--esp32-space-observatory",
    "basedhardware--omi",
    "basedhardware--openglass",
    "cgro00--desk-robot",
    "koosoli--esphomedesigner",
    "maxgramser--homeassistant_espscreen",
    "owlaiproject--owl",
    "puritysb--agentdeck",
    "usetrmnl--trmnl-firmware",
    "seeed-studio--kicad-mcp-server",
    "lukeswitz--antihunter",
  ],
  adafruit: ["scottbez1--smartknob", "jasoncoon--esp32-fastled-webserver"],
  m5stack: [
    "openai--openai-live-esp32",
    "espkvm--espkvm",
    "stack-chan--stack-chan",
    "amcchord--m5tab-macintosh",
    "koosoli--esphomedesigner",
    "hardcoreerik--orcsdr",
    "bitmaker-hub--nerdminer_v2",
    "sharandac--my-ttgo-watch",
    "geo-tp--ultimate-remote",
    "geo-tp--esp32-bit-pirate",
    "0ct0sec--m5porkchop",
    "7h30th3r0n3--evil-m5project",
    "n0xa--m5stick-nemo",
  ],
  lilygo: [
    "puritysb--agentdeck",
    "qewer33--qpaperos",
    "tinygs--tinygs",
    "jgauchia--icenav-v3",
    "scottbez1--smartknob",
    "richonguzman--lora_aprs_igate",
    "sharandac--my-ttgo-watch",
    "bitmaker-hub--nerdminer_v2",
    "attermann--microreticulum",
    "skizzophrenic--squachwatch-cyd",
  ],
};
export function platformsFor(p: {
  category: string;
  slug: string;
  groups?: string[];
}) {
  return platforms
    .filter(
      (x) =>
        x.name === p.category ||
        p.groups?.includes(x.name) ||
        x.existing.includes(p.slug) ||
        references[x.slug]?.includes(p.slug),
    )
    .sort(
      (a, b) => Number(b.name === p.category) - Number(a.name === p.category),
    );
}
