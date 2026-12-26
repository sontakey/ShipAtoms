import json, subprocess, re
from pathlib import Path

projects = json.load(open("data/projects.json"))


def match(p):
    return re.search(
        r"Voron-2$|BoxTurtle|ERCF_v2|IceNav-v3|sesame-robot|Stack-chan/Stack-chan|Watchy$|ElectronBot$|HoloCubic$|iphone-agent$|PocketMage_PDA|esphome-touch-display-mount|spotmicroesp32|YAPP_Box|L-ink_Card|esp-box$|T-Display-S3$|FreeTouchDeck|NEST-MINI|silkscreen-pcb|CNC_Controller|esp32-poe$",
        p["repo"],
        re.I,
    )


evidence = {}
for p in filter(match, projects):
    repo = p["repo"]
    if p["license"] in ["Unknown", "Custom/Other", "none listed"]:
        continue
    f = Path(".cache") / (p["slug"] + ".tree")
    if not f.exists():
        subprocess.run(
            [
                "curl",
                "-fsSL",
                "--max-time",
                "12",
                "https://api.github.com/repos/" + repo + "/git/trees/HEAD?recursive=1",
                "-o",
                str(f),
            ]
        )
    if not f.exists():
        continue
    obj = json.loads(f.read_text())
    paths = [
        x["path"] for x in obj["tree"] if x["type"] == "blob" and x.get("size", 0) > 500
    ]
    license = next(
        (x for x in paths if re.match(r"^(license|copying)(\.|$)", x, re.I)), None
    )
    assets = [
        x
        for x in paths
        if re.search(r"\.(step|stp|stl)$", x, re.I)
        and not re.search(
            r"(node_modules|library|example|3dshapes|connector|footprint)", x, re.I
        )
    ]
    if p["slug"] in [
        "olimex--esp32-poe",
        "iandchasse--silkscreen-pcb",
        "mrwheel--yapp_box",
        "xinyuan-lilygo--t-display-s3",
        "dorianborian--sesame-robot",
    ]:
        continue
    if license and assets:
        print(repo, license, assets[:2])
        evidence[p["slug"]] = dict(commit=obj["sha"], license=license, files=assets[:4])
Path("data/evidence.json").write_text(json.dumps(evidence, indent=2))
