"""Build one App Pixels project or the entire catalog with Git and Arduino CLI 1.6.1."""
import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / ".cache/app-pixels"
INDEX = "https://espressif.github.io/arduino-esp32/package_esp32_index.json"
BOARD = ("esp32:esp32:esp32s3:USBMode=default,CDCOnBoot=cdc,PSRAM=opi,"
         "FlashSize=16M,FlashMode=qio,PartitionScheme=app3M_fat9M_16MB,"
         "UploadSpeed=921600,LoopCore=1,EventsCore=1")
LIBRARIES = [
    "GFX Library for Arduino@1.7.0", "XPowersLib@0.3.3", "SensorLib@0.4.1",
    "Adafruit XCA9554@1.0.0", "Adafruit BusIO@1.17.4", "ArduinoJson@7.4.3",
    "Adafruit GFX Library@2.0.1",
]


def arduino(*args):
    env = dict(os.environ)
    for key in ("DATA", "DOWNLOADS", "USER"):
        env["ARDUINO_DIRECTORIES_" + key] = str(WORK / key.lower())
    subprocess.run(["arduino-cli", *args], check=True, env=env)


def build(project):
    slug = project["slug"]
    name = slug.removeprefix("app-pixels-")
    with tempfile.TemporaryDirectory(dir=WORK) as temp:
        src = Path(temp) / name
        out = Path(temp) / "build"
        subprocess.run(["git", "init", "-q", src], check=True)
        subprocess.run(["git", "fetch", "--depth=1", project["repo"],
                        project["commit"]], cwd=src, check=True)
        subprocess.run(["git", "checkout", "--detach", project["commit"]],
                       cwd=src, check=True)
        arduino("compile", "-j", "2", "-b", BOARD, "--build-path", out, src)
        merged = (out / (name + ".ino.merged.bin")).read_bytes()
        app = (out / (name + ".ino.bin")).read_bytes()
        end = 0x10000 + len(app)
        if merged[0x10000:end] != app or merged[end:].strip(b"\xff"):
            raise ValueError("Unexpected merged layout for " + name)
        dest = WORK / "out" / (slug + "-" + project["version"] + ".bin")
        dest.write_bytes(merged[:end])
        print(dest)


if __name__ == "__main__":
    hub = json.loads((ROOT / "data/flash-hub.json").read_text())
    apps = {k: v for k, v in hub["projects"].items()
            if v.get("collection") == "app-pixels"}
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", choices=[*apps, "all"])
    args = parser.parse_args()
    cli = json.loads(subprocess.check_output(["arduino-cli", "version", "--format", "json"]))
    if cli["VersionString"] != "1.6.1":
        parser.error("Use Arduino CLI 1.6.1 to match the published build.")
    (WORK / "out").mkdir(parents=True, exist_ok=True)
    arduino("core", "update-index", "--additional-urls", INDEX)
    arduino("core", "install", "esp32:esp32@3.3.13", "--additional-urls", INDEX)
    arduino("lib", "update-index")
    arduino("lib", "install", "--no-deps", *LIBRARIES)
    for key, project in apps.items():
        if args.project in (key, "all"):
            build(project)
