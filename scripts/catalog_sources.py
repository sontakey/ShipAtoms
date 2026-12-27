"""Extract reviewable evidence. File classes describe individual paths, never complete kits."""

import re

from enrich import P, cache, json, projects

excluded = re.compile(
    r"test|fixture|mock|example|template|(?:^|/)(?:lib|__tests__|__mocks__|tests?|fixtures?|mocks?|specs?|testdata|testing|unit[_-]?tests?|examples?|samples?|demos?|templates?|ci|automation|\.github|\.gitlab|\.vscode|\.circleci|vendor|node_modules|third.party|\.pio|dependencies|libraries|__MACOSX)(?:/|$)",
    re.IGNORECASE,
)
formats = {
    "KiCad project": r"\.kicad_pro$",
    "Fusion": r"\.f3d$",
    "FreeCAD": r"\.fcstd$",
    "Kconfig": r"(^|/)Kconfig$",
    "Build guide": r"(^|/)(build|usage|hardware|getting_started|quickstart|wiring|fabrication)\.(md|rst|pdf)$",
    "KiCad board": r"\.kicad_pcb$",
    "Schematic": r"\.(kicad_sch|sch|schdoc)$",
    "Altium board": r"\.pcbdoc$",
    "EasyEDA": r"easyeda.*\.json$",
    "Gerber": r"\.(gbr|gtl|gbl)$|gerber.*\.zip$",
    "STEP": r"\.st(ep|p)$",
    "STL": r"\.stl$",
    "3MF": r"\.3mf$",
    "OpenSCAD": r"\.scad$",
    "Parts list": r"\b(bom|bill.of.materials)\b.*\.(csv|xlsx?|md|pdf|ods)$",
    "Placement": r"\b(cpl|pick.and.place|centroid)\b.*\.(csv|xlsx?|txt)$|\.pos$",
    "PlatformIO": r"(^|/)platformio\.ini$",
    "Arduino sketch": r"\.ino$",
    "ESP-IDF config": r"(^|/)sdkconfig(\.defaults)?$",
    "Python package": r"(^|/)pyproject\.toml$",
    "Node package": r"^package\.json$",
    "Rust package": r"(^|/)Cargo\.toml$",
    "Build rules": r"(^|/)(CMakeLists.txt|Makefile)$",
    "Setup guide": r"(^|/)(install(ation)?|getting.started|quick.start|building|assembly|setup)\.(md|rst|txt|pdf)$",
    "License": r"^(license|copying|licence)(\.[a-z]+)?$",
}
terms = "ESP32-S3|ESP32-C3|ESP32-S2|ESP32-C6|ESP32-PICO-D4|RP2040|STM32|ATmega328P|nRF52840|Raspberry Pi|MPU6050|BME280|BME680|DHT22|DS18B20|ST7789|ILI9341|SSD1306|SX1276|OV2640|MAX98357A|WS2812B|LoRa|Bluetooth LE|BLE|MQTT|Zigbee|Home Assistant|ESPHome|ESP-IDF|PlatformIO|Arduino IDE|MicroPython|CircuitPython|LVGL|FreeRTOS|Klipper|Marlin|KiCad|EasyEDA|FreeCAD|Fusion 360|OpenSCAD|PrusaSlicer|Docker|Python|Node.js|MCP"


def extract(p):
    a = json.loads((cache / (p["slug"] + ".json")).read_text())
    m = a["meta"]
    tree = a["tree"]
    read = a["readme"]
    paths = sorted(
        [
            x["path"]
            for x in tree["tree"]
            if x["type"] == "blob"
            and not excluded.search(x["path"])
            and not re.search(
                r"[^\x20-\x7e]|(?:^|/)(?:test|mock|fixture)[_.-]",
                x["path"],
                re.IGNORECASE,
            )
        ],
        key=lambda s: (
            bool(
                re.search(
                    r"(^|/)(docs?|archive|old|backup|deprecated)/", s, re.IGNORECASE
                )
            ),
            s.count("/"),
            len(s),
            s,
        ),
    )
    files = {}
    for label, pattern in formats.items():
        match = next(
            (
                s
                for s in paths
                if (
                    label in {"Build guide", "Setup guide"}
                    or not re.search(r"(^|/)docs?/", s, re.IGNORECASE)
                )
                and re.search(
                    pattern,
                    s.replace("_", " ") if label in ("Parts list", "Placement") else s,
                    re.IGNORECASE,
                )
            ),
            None,
        )
        if match:
            files[label] = match
    mentions = [
        t
        for t in terms.split("|")
        if re.search(
            r"(?<![a-z0-9])" + re.escape(t) + r"(?![a-z0-9])", read, re.IGNORECASE
        )
    ]
    limited = (
        "No readable README"
        if not read.strip()
        else "Short README"
        if len(re.sub(r"https?://\S+|<[^>]+>|\s", "", read)) < 350
        else ""
    )
    if tree.get("truncated"):
        limited += " Partial file tree"
    dirs = [
        x["path"]
        for x in tree["tree"]
        if x["type"] == "tree"
        and "/" not in x["path"]
        and x["path"].isascii()
        and not excluded.search(x["path"])
        and re.search(
            r"docs?\b|hardware|pcb|cad|firmware|mechanical|assembly|schematic",
            x["path"],
            re.IGNORECASE,
        )
    ]
    video = re.search(
        r"https://(?:www\.)?(?:youtube\.com/watch\?v=|youtu\.be/|bilibili\.com/video/)[\w-]+",
        read,
        re.ASCII,
    )
    review = cache / (p["slug"] + ".review")
    extra = json.loads(review.read_text()) if review.exists() else {}
    boards = list(
        dict.fromkeys(
            re.findall(
                r"(?im)^board[ \t]*=[ \t]*([a-z0-9_.-]+)[ \t]*(?:;.*)?$",
                extra.get("PlatformIO", "")
                if files.get("PlatformIO")
                and extra.get("_platformio") == files["PlatformIO"]
                else "",
            )
        )
    )[:5]
    topics = {
        "Connectivity": [
            "Wi-Fi",
            "Bluetooth",
            "Zigbee",
            "LoRa",
            "MQTT",
            "ESP-NOW",
            "WebSocket",
            "CAN bus",
            "Modbus",
            "USB HID",
            "Thread network",
        ],
        "Interface": [
            "touchscreen",
            "e-paper",
            "OLED",
            "TFT",
            "rotary encoder",
            "web interface",
            "voice control",
            "LED matrix",
            "joystick",
            "MIDI",
            "haptic feedback",
        ],
        "Firmware": [
            "OTA",
            "bootloader",
            "deep sleep",
            "I2S",
            "I2C",
            "SPI",
            "UART",
            "PWM",
            "SD card",
            "PSRAM",
            "wake word",
            "speech recognition",
        ],
        "Board design": [
            "schematic",
            "netlist",
            "footprint",
            "routing",
            "Gerber",
            "pick and place",
            "bill of materials",
            "design rules",
            "DRC",
        ],
        "Mechanics": [
            "parametric",
            "enclosure",
            "G-code",
            "toolpath",
            "filament",
            "slicer",
            "bed leveling",
            "extruder",
            "hotend",
            "kinematics",
            "mounting holes",
            "heat-set inserts",
        ],
        "Integration": [
            "MCP server",
            "REST API",
            "Docker Compose",
            "WebUSB",
            "serial port",
            "Home Assistant",
            "OctoPrint",
            "command line",
            "VS Code",
        ],
    }
    plain = re.sub(r"https?://\S+|<[^>]+>", " ", read)
    features = {
        k: [
            t
            for t in terms
            if re.search(
                r"(?<![a-z0-9])"
                + re.escape(t).replace(r"\-", r"[- ]?")
                + r"(?![a-z0-9])",
                plain,
                re.IGNORECASE,
            )
        ]
        for k, terms in topics.items()
    }
    demo = re.search(
        r"\[(?:live |online )?demo\]\((https://[a-zA-Z0-9./_-]+)\)", read, re.IGNORECASE
    )
    return {
        "features": {k: v for k, v in features.items() if v},
        "demo": demo[1] if demo else None,
        "boards": boards,
        "owner": m["owner"]["login"],
        "org": m["owner"]["type"] == "Organization",
        "repo": m["full_name"],
        "sha": tree["sha"],
        "language": m["language"],
        "archived": m["archived"],
        "readme": a["path"],
        "mentions": mentions,
        "files": files,
        "folders": dirs[:6],
        "limited": limited.strip(),
        "video": video[0] if video else None,
        "license": (m["license"] or {}).get("spdx_id"),
    }


out = {
    p["slug"]: extract(p) for p in projects if (cache / (p["slug"] + ".json")).exists()
}
print(len(out), "sources")
if len(out) == len(projects):
    P("data/sources.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    )
else:
    raise SystemExit("Incomplete source cache. Check fetch failures before continuing.")
for k, v in out.items():
    if v["limited"]:
        print(k, v["limited"])
