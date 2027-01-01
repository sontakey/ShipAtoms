"""Local ShipAtoms studio. Render files into fresh review directories, outside public."""

import argparse
import json
import shutil
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory, mkdtemp

from .studio import ROOT, render, run

LIBRARY = ROOT / "data" / "project-films.json"
MOVIES = ROOT / "public" / "motion"
CACHE = ROOT / ".cache" / "motion"
FILES = ("product.mp4", "product.webm", "poster.webp")


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def workspace(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = Path(mkdtemp(prefix=name + "-", dir=CACHE))
    print(f"Studio files: {path}", flush=True)
    (path / "output").mkdir()
    return path


def project(slug):
    record = next(
        (p for p in json.loads((ROOT / "data/projects.json").read_text()) if p["slug"] == slug), None
    )
    if not record:
        raise ValueError(f"Unknown ShipAtoms project: {slug}")
    source = json.loads((ROOT / "data/sources.json").read_text()).get(slug, {})
    return {"slug": slug, "repo": record["repo"], "revision": source.get("sha")}


def finish(work, metadata):
    from .encode import webm
    from .review import contact_sheet

    out = work / "output"
    for path in sorted(out.glob("*.mp4")):
        webm(path)
    contact_sheet(out / "product.mp4", out / "review.jpg", metadata.get("frames", 240))
    files = {f.name: digest(f) for f in sorted(out.iterdir()) if f.suffix in {".mp4", ".webm", ".webp"}}
    (out / "review.json").write_text(
        json.dumps({**metadata, "files": files}, indent=2, ensure_ascii=False) + "\n"
    )
    print(f"Review {out / 'review.jpg'} and play the movies in {out}")


def film(slug):
    record = project(slug)
    if slug not in json.loads(LIBRARY.read_text()):
        raise ValueError("No authored film for this entry. Use export for the automatic animation.")
    work = workspace(slug)
    out = work / "output"
    if slug == "ruvnet--ruview":
        from PIL import Image

        from .room import room
        from .ruview import produce

        scene = work / "room.json"
        room().write(scene, (2560, 1440), background="transparent")
        plate = work / "room.png"
        render(scene, plate, samples=128)
        with Image.open(plate) as image:
            produce(image, out)
    elif slug == "ahujasid--mcp-for-blender":
        from .sculpture import produce

        produce(work, out)
    else:
        raise ValueError(f"Missing original scene for {slug}")
    finish(work, record)


def study(path):
    from .cad import model_path, product_scene
    from .tutorial import FPS, FRAMES, SIZE, deliver

    recipe = json.loads(path.read_text())
    if not recipe["title"].strip() or not recipe["models"] or not recipe["steps"]:
        raise ValueError("Provide a title, a model and at least one step")
    for step in recipe["steps"]:
        if not step["parts"] or not all(step[key].strip() for key in ("label", "title", "instruction")):
            raise ValueError("Each step needs parts, a label, a title and an instruction")
    models = [model_path(path.parent, item) for item in recipe["models"]]
    inputs = {p.name: digest(p) for p in [path, *models]}
    model, anchors = product_scene(path.parent, recipe, FRAMES, FPS)
    work = workspace("cad")
    source = work / "study.json"
    model.write(source, SIZE, FPS, (FRAMES + 1) / FPS)
    take = work / "frames"
    render(source, take, samples=64)
    deliver(take, work / "output", recipe["title"], recipe["steps"], anchors)
    total = FRAMES * 2 + (FPS * 2 if len(recipe["steps"]) > 1 else 0)
    finish(work, {"kind": "local CAD study", "frames": total, "recipe": recipe, "inputs": inputs})


def export(slug, destination):
    record = project(slug)
    if destination.suffix.lower() != ".mp4" or destination.exists() or destination.is_symlink():
        raise ValueError(f"Use a new MP4 path: {destination}")
    if (ROOT / "public") in destination.resolve().parents:
        raise ValueError("Review the movie outside public before registering any new artwork")
    destination.parent.mkdir(exist_ok=True, parents=True)
    approved = json.loads(LIBRARY.read_text()).get(slug)
    with TemporaryDirectory(dir=destination.parent) as temp:
        out = Path(temp) / "export.mp4"
        if approved and all(approved[k] == record[k] for k in ("repo", "revision")):
            source = MOVIES / slug / "product.mp4"
            if digest(source) != approved["files"][source.name]:
                raise ValueError(f"Unreviewed film change: {source}")
            shutil.copyfile(source, out)
        else:
            from PIL import Image

            from .encode import encode

            frames = Path(temp).resolve() / "frames"
            run("node", "scripts/motion/illustrate.mjs", "frames", frames, slug, cwd=ROOT)

            def sequence():
                for i in range(240):
                    with Image.open(frames / f"{i:03}.png") as frame:
                        yield frame.convert("RGB")

            encode(out, sequence(), (1440, 810), 30, crf=18)
        out.replace(destination)
    print(f"Saved {destination.resolve()}")


def verify():
    from .encode import verify as check_movie
    from .encode import verify_webm
    from .review import contact_sheet

    work = workspace("verification")
    for slug, approved in json.loads(LIBRARY.read_text()).items():
        folder = MOVIES / slug
        if {name: digest(folder / name) for name in FILES} != approved["files"]:
            raise ValueError(f"Unreviewed film change for {slug}")
        movie = folder / "product.mp4"
        # Published AVC files are the 720p delivery encodes, downsampled
        # from the studio masters. Their VP9 alternatives are 1120 × 630.
        check_movie(movie, 240, (1280, 720), 30)
        verify_webm(movie)
        contact_sheet(movie, work / "output" / (slug + ".jpg"))


def main():
    parser = argparse.ArgumentParser(prog="python -m scripts.motion", description=__doc__)
    jobs = parser.add_subparsers(dest="job", required=True)
    jobs.add_parser("verify", help="Decode and sample the registered films")
    jobs.add_parser("render", help="Rebuild an authored film for review").add_argument("slug")
    jobs.add_parser("inspect", help="Print CAD part numbers and extents in mm").add_argument(
        "files", nargs="+", type=Path
    )
    jobs.add_parser("cad", help="Render an exploded study from a JSON recipe").add_argument(
        "recipe", type=Path
    )
    save = jobs.add_parser("export", help="Save any project's site animation as a silent MP4")
    save.add_argument("slug")
    save.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.job == "inspect":
        from .cad import inspect

        inspect(args.files)
    elif args.job == "render":
        film(args.slug)
    elif args.job == "cad":
        study(args.recipe)
    elif args.job == "export":
        export(args.slug, args.output)
    else:
        verify()


if __name__ == "__main__":
    main()
