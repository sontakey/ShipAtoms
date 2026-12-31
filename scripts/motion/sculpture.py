"""An illustrated editing sequence using a real Blender mesh and Vork tracks.

The clay stack opens, each layer turns a little further, then the glaze sweeps up.
The example is pre-authored locally and makes no connection to a running MCP server.
"""

import json
from functools import lru_cache
from math import cos, pi, sin, tau
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from .encode import encode
from .studio import Scene, font_path, render, rgb, run, tool, view

SIZE = (1440, 810)
FPS = 30
SECONDS = 8
COUNT = 24


def smooth(u):
    t = min(1, max(0, u))
    return t * t * t * (10 + t * (-15 + 6 * t))


def pose(t, i):
    a = i / (COUNT - 1)
    reset = 1 - smooth((t - 6.42) / 1.58)
    lift = smooth((t - 0.11) / 1.91) * reset
    twist = smooth((t - 1.80 - a * 0.55) / 2.30) * reset
    glaze = smooth((t - 4.28 - a * 1.19) / 0.66) * reset
    angle = 0.13 + 0.20 * sin(t * tau / SECONDS) + (a - 0.13) * (0.38 + twist * pi * 0.91)
    # The rings rotate about their shared vertical axis. Even closed, adjacent
    # faces are 2 mm apart. The bottom face stays planted on the sweep.
    y = 0.026 + (0.054 + 0.018 * lift) * i
    size = 0.91 + 0.17 * cos(a * pi * 2 + 0.68) * twist
    base = rgb("7fa79c")
    tint = rgb("ff692a" if i in (4, 5, 17) else "085f48" if i < 8 else "24a677" if i < 16 else "87ebc8")
    color = [x * (1 - glaze) + z * glaze for x, z in zip(base, tint, strict=True)]
    x = 0.18 * sin(a * pi * 3 - 0.25) * (1 - lift)
    return [x, y, 0], {"euler": [0, angle, 0]}, [size, 1, size], color


def scene(work):
    mesh = work / "ring.json"
    run(
        tool("blender"),
        "-b",
        "--factory-startup",
        "--python-exit-code",
        1,
        "-P",
        Path(__file__).with_name("ring.py"),
        "--",
        mesh.resolve(),
    )
    s = Scene()
    ring = json.loads(mesh.read_text())
    s.mesh("ring", **ring)
    times = [i / FPS for i in range(SECONDS * FPS + 1)]
    for i in range(COUNT):
        name = f"tile_{i}"
        s.paint(name, "7fa79c", 0.19, 0.29)
        s.add("ring", name, (0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), name=name)
        states = [pose(t, i) for t in times]
        for j, path in enumerate(
            [["nodes", name, field] for field in ("translation", "rotation", "scale")]
            + [["materials", name, "inputs", "base_color"]]
        ):
            s.tracks.append(
                {"path": path, "keys": [[t, p[j]] for t, p in zip(times, states, strict=True)]}
            )
    s.paint("matte", "f2faf6", 0.87)
    s.box("matte", (0, -0.03, 0), (45, 0.06, 45))
    s.nodes.append(
        {"type": "light", "shape": "environment", "energy": 0.40, "color": [0.90, 0.998, 0.98]}
    )
    s.area((-3.7, 4.7, 2.4), (0, 0.9, 0), [4, 3.8], 257, "fff7ed")
    s.area((2.7, 3.7, -2.5), (0, 1, 0), [0.9, 2.7], 252, "edfffc")
    s.area((4.0, 1.5, 2.9), (0, 0.9, 0), [1.1, 2.6], 63, "c7ebff")
    s.area((-2.8, 2.9, -1.45), (0, 1, 0), [0.5, 1.7], 42, "ffb679")
    width = 5.28
    yaw, elevation = 29, 27
    right = view(yaw, elevation, width)[0]
    s.camera(yaw, elevation, width, (-right[0] * width * 0.186, 0.784, -right[2] * width * 0.186))
    return s


@lru_cache(maxsize=24)
def font(size, mono=False):
    return ImageFont.truetype(font_path(mono), size)


def overlay(image, t):
    img = image.convert("RGB").resize(SIZE, Image.Resampling.LANCZOS)
    # Extend the daylight sweep behind the editing prompts.
    left = Image.linear_gradient("L").rotate(90).resize((754, SIZE[1]))
    img.paste("#f4f8f4", (0, 0, 754, SIZE[1]), left.point(lambda x: 235 * smooth((255 - x) / 160)))
    d = ImageDraw.Draw(img, "RGBA")
    ink = "#112e26"
    d.text((70, 96), "MCP for Blender", ink, font=font(54), anchor="lm")
    d.text((72, 157), "MESH EDITING EXAMPLE", "#436657", font=font(22, True), anchor="lm")
    progress = [1, smooth((t - 1.84) / 0.36), smooth((t - 4.20) / 0.36)]
    for i, text in enumerate(["Stack 24 rings", "Twist each layer", "Add a glaze"]):
        y = 305 + i * 113
        if i < 2:
            d.line((94, y + 30, 94, y + 83), fill="#adc8bc", width=3)
        strength = progress[i] * (1 - smooth((t - 7.40) / 0.57)) if i else 1
        active = strength * (1 - progress[i + 1] * (1 - smooth((t - 7.4) / 0.57)) if i < 2 else 1)
        fill = "#14654b" if strength > 0.5 else "#ccddd5"
        d.ellipse((70, y - 24, 118, y + 24), fill=fill)
        d.text(
            (94, y - 1), str(i + 1), "white" if strength > 0.5 else ink, font=font(24, True), anchor="mm"
        )
        d.text((143, y - 1), text, ink if strength > 0.5 else "#586f68", font=font(36), anchor="lm")
        if active:
            d.line(
                (143, y + 36, 143 + round(font(36).getlength(text) * active), y + 36),
                fill="#e77a47",
                width=5,
            )
    return img


def produce(work, output):
    source = work / "sculpture.json"
    scene(work).write(source, SIZE, FPS, SECONDS)
    take = work / "frames"
    render(source, take, samples=64)
    files = sorted(take.glob("*.png"))
    if len(files) != SECONDS * FPS:
        raise ValueError("Incomplete sculpture take")

    def frames():
        for i, path in enumerate(files):
            with Image.open(path) as raw:
                frame = overlay(raw, i / FPS)
            if i == 174:
                frame.save(output / "poster.webp", quality=93, method=6)
            yield frame

    encode(output / "product.mp4", frames(), SIZE, FPS, crf=18)
