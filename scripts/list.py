from pathlib import Path
import json, re

base = Path("/Users/anton/Obsidian/vibe-manufacturing-wiki")
esp = json.loads(next(base.glob("07*/esp32-projects.json")).read_text())
files = sorted(base.glob("09*/*.md")) + list(base.glob("08*/open-source*.md"))


def repos(s):
    return re.findall(r"https://github.com/([\w.-]+/[\w.-]+)", s)


def slug(r):
    return r.lower().replace("/", "--")


if __name__ == "__main__":
    out = {
        p["repo"].lower(): dict(repo=p["repo"], slug=p["slug"]) for p in esp["projects"]
    }
    for f in files:
        for r in repos(f.read_text()):
            out.setdefault(r.lower(), dict(repo=r, slug=slug(r)))
    print(json.dumps(list(out.values())))
