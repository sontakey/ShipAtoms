"""Only export whitelisted public fields from the read-only research catalog."""

from list import *
from collections import Counter

catalog = next(base.glob("07*/esp32-projects-catalog.md")).read_text()
assert (
    len(esp["projects"])
    == esp["total_projects"]
    == int(re.search("total_projects: (\\d+)", catalog)[1])
)
records = {}


def clean(summary):
    s = re.sub(r"\[([^\]]+)\]\(https?://[^)]*\)", r"\1", summary.split("Note: [[")[0])
    s = s.replace("**", "").replace("`", "").replace(" — ", ". ").replace("; ", ", ")
    return s.strip()


for p in esp["projects"]:
    assert p["repo"].lower() in catalog.lower(), p["repo"]
    row = {
        k: p[k]
        for k in (
            "repo",
            "slug",
            "name",
            "url",
            "stars",
            "license",
            "pushed",
            "category",
            "category_slug",
            "chips",
            "hardware_type",
            "capabilities",
            "has_cad",
            "has_pcb",
            "has_kicad",
        )
    }
    row.update(groups=["ESP32"], summary=clean(p["summary"]))
    records[p["repo"].lower()] = row


def add(r, category, group, summary, stars, license, pushed=""):
    rkey = r.lower()
    if rkey not in records:
        records[rkey] = dict(
            repo=r,
            slug=slug(r),
            name=r.split("/")[1],
            url="https://github.com/" + r,
            stars=int(stars.replace(",", "")),
            license=license,
            pushed=pushed,
            category=category,
            category_slug="",
            chips=[],
            capabilities=[],
            summary=clean(summary),
            groups=[],
        )
    item = records[rkey]
    if group not in item["groups"]:
        item["groups"].append(group)
    if group == "Additive":
        item["pillar"] = category
    if group == "Design tools" and "mcp" in (r + " " + summary).lower():
        item["groups"].append("MCP")


names = [
    "Hybrid hardware",
    "Materials",
    "Parametric CAD",
    "Printers & firmware",
    "Slicers & toolpaths",
]
for f, cat in zip(files[1:-1], names):
    assert f.name.split("-")[0] in {
        "hybrid",
        "materials",
        "parametric",
        "printers",
        "slicers",
    }
    for line in f.read_text().splitlines():
        if not repos(line):
            continue
        if line.startswith("| ["):
            r = repos(line)[0]
            s, n, l, d = line.split(" | ")[1:5]
            add(r, cat, "Additive", s, n, l, d.rstrip(" |"))
        for r, n, l in re.findall(
            r"github.com/([\w.-]+/[\w.-]+)\) \(([\d,]+)\u2605, ([^,)]+)", line
        ):
            summary = {
                "BambuHelper": "Desk monitor for Bambu Lab printers.",
                "YAPP_Box": "Parametric electronics enclosure generator.",
                "lib3mf": "Library for reading and writing 3MF files.",
                "esp-web-tools": "Flash ESP firmware from a web browser.",
                "Adafruit_WebSerial_ESPTool": "Program ESP devices over Web Serial.",
                "mcp-klipper-docs": "Look up Klipper documentation with an MCP client.",
            }.get(
                r.split("/")[1],
                "Community MCP integration for Klipper printer firmware.",
            )
            if (
                r.lower() not in records
                or "Additive" not in records[r.lower()]["groups"]
            ):
                add(
                    r,
                    "Parametric CAD" if r == "mrWheel/YAPP_Box" else cat,
                    "Additive",
                    summary,
                    n,
                    l,
                )
for line in files[-1].read_text().splitlines():
    if line.startswith("## "):
        category = (
            [
                "PCB design",
                "Mechanical CAD",
                "Parts & fabrication",
                "Firmware & robotics",
            ][int(line[3]) - 1]
            if line[3].isdigit()
            else "Hardware"
        )
    if not line.startswith("| [") or not repos(line):
        continue
    n, l, d, s = line.split(" | ")[1:5]
    add(repos(line)[0], category, "Design tools", s, n, l, d)
allrepos = {r.lower() for f in files for r in repos(f.read_text())}
assert not allrepos - records.keys(), allrepos - records.keys()
assert len(set(p["slug"] for p in records.values())) == len(records)
edits = json.loads(Path("data/edits.json").read_text())
for p in records.values():
    p["summary"] = edits.get(p["name"], p["summary"])
    if (
        "mcp" in p["repo"].lower()
        or ("Additive" in p["groups"] and re.search(r"\bMCP\b", p["summary"]))
    ) and "MCP" not in p["groups"]:
        p["groups"].append("MCP")
assert records["onehumanbeing/esp32-iphone-agent"]["license"] == "MIT"
Path("data/projects.json").write_text(
    json.dumps(list(records.values()), ensure_ascii=False, indent=1)
)
Path("data/catalog.json").write_text(
    json.dumps(dict(updated=esp["updated"], categories=esp["categories"]), indent=1)
)
print(len(records), Counter(g for p in records.values() for g in p["groups"]))
