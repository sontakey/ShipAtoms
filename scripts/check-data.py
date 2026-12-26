"""Read the vault and compare public catalog fields without touching the sources."""

from pathlib import Path
import json
from collections import Counter
from list import esp, files, repos, base

data = json.load(open("data/projects.json"))
by_repo = {p["repo"].lower(): p for p in data}
assert len(by_repo) == len(data)
assert len(set(p["slug"] for p in data)) == len(data)
for p in esp["projects"]:
    row = by_repo[p["repo"].lower()]
    for key in [
        "repo",
        "slug",
        "url",
        "stars",
        "license",
        "category",
        "chips",
        "capabilities",
        "pushed",
        "has_pcb",
        "has_kicad",
        "has_cad",
    ]:
        assert p[key] == row[key], (p["repo"], key)
add = {r.lower() for f in files[:-1] for r in repos(f.read_text())}
assert add == {r for r, p in by_repo.items() if "Additive" in p["groups"]}
examples = [
    "onehumanbeing/esp32-iphone-agent",
    "espressif/esp-sr",
    "keralots/bambuhelper",
    "armoredturtle/boxturtle",
    "wavenumber-eng/altium_monkey",
    "tscircuit/tscircuit",
]
checks = []
for repo in examples:
    row = by_repo[repo]
    if "ESP32" in row["groups"]:
        note = next(base.glob("07*/esp32-projects/" + row["slug"] + ".md")).read_text()
        assert row["repo"] in note and row["license"] in note
        source = note.split("## Plain-English Summary")[1].split("##")[0].strip()
        assert source == next(
            p["summary"] for p in esp["projects"] if p["repo"].lower() == repo
        )
    else:
        source = next(
            l
            for f in files[1:]
            for l in f.read_text().splitlines()
            if "github.com/" + repo + ")" in l.lower() and l.startswith("| [")
        )
        assert row["license"] in source and f"{row['stars']:,}" in source
    checks.append(
        {
            "repo": repo,
            "license": row["license"],
            "stars": row["stars"],
            "published": row["summary"],
        }
    )
evidence = json.load(open("data/evidence.json"))
for p in data:
    if p["slug"] in evidence:
        assert p["license"] not in ("Unknown", "none", "none listed", "Custom/Other")
assert not any(not p["summary"].strip() for p in data)
report = {
    "repositories": len(data),
    "groups": Counter(g for p in data for g in p["groups"]),
    "esp32_fields_checked": len(esp["projects"]),
    "additive_unique_urls": len(add),
    "sample_records": checks,
}
Path("verification/catalog-check.json").write_text(json.dumps(report, indent=2))
print(report)
