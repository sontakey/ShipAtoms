"""Original miniature sets for the catalog's procedural short films.

Render once. A normal website build reuses the approved light passes. The
animation draws into the clear space above the floor of each miniature.
"""

import argparse
import json
from pathlib import Path

from PIL import Image

from .ruview import background
from .scenery import build
from .studio import ROOT, render

SETS = json.loads((ROOT / "data/motion-stages.json").read_text())


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("destination", type=Path)
    cli.add_argument("--draft", action="store_true")
    cli.add_argument("--only", choices=SETS, nargs="+")
    args = cli.parse_args()
    dest = args.destination.resolve()
    if (ROOT / "public").resolve() in (dest, *dest.parents):
        raise ValueError("Inspect the sets before publishing them.")
    dest.mkdir(parents=True)
    for name in args.only or SETS:
        src, out = dest / (name + ".json"), dest / (name + ".png")
        scene = build(SETS[name])
        scene.write(src, (1440, 810) if args.draft else (2560, 1440), background="transparent")
        render(src, out, samples=16 if args.draft else 128)
        with Image.open(out) as image:
            plate = background(image.convert("RGBA")).resize((1440, 810), Image.Resampling.LANCZOS)
            plate.save(dest / (name + ".webp"), "WEBP", quality=90, method=6)
            plate.resize((632, 356)).save(dest / (name + "-proof.jpg"), quality=94)


if __name__ == "__main__":
    main()
