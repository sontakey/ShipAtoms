"""Encode the homepage's WebGL frames for browsers without 3D rendering."""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

from .encode import encode, webm
from .studio import ROOT


def composite(path, theme, side):
    # Continue the page's diffuse pool of light underneath the CSS edge fade.
    center, edge = (
        ((27, 81, 70), (14, 36, 32))
        if theme == "night"
        else ((189, 235, 220), (234, 247, 241))
    )
    size = side, side
    x = np.linspace(-1, 1, side)
    radius = np.hypot(x[None, :] * 0.64, x[:, None] * 0.88)
    blend = np.clip(radius[:, :, None], 0, 1)
    base = Image.fromarray((center * (1 - blend) + edge * blend).astype("uint8"))
    for item in sorted((path / theme).glob("*.png")):
        with Image.open(item) as source:
            frame = source.convert("RGBA").resize(size, Image.Resampling.LANCZOS)
            bg = base.copy()
            bg.paste(frame, mask=frame.getchannel("A"))
            yield bg


def main(directory):
    if (ROOT / "public").resolve() in (directory, *directory.parents):
        raise ValueError("Review the renders outside public first")
    for theme in ["day", "night"]:
        if len(list((directory / theme).glob("*.png"))) != 768:
            raise ValueError("Expected a full 25.6 s loop at 30 fps")
        movie = directory / (theme + ".mp4")
        size = (704, 704)
        frames = encode(movie, composite(directory, theme, size[0]), size, 30, crf=31)
        # There is motion across the splice. Compare the step to its neighbors.
        ends = np.concatenate((frames[-3:], frames[:3]))
        delta = np.abs(np.diff(ends, axis=0)).mean(axis=(1, 2))
        if delta[2] > 1.5 * max(delta[1], delta[3]):
            raise ValueError("Check the loop seam")
        webm(movie, size=(608, 608), crf=45, keyframe=90, speed=4)


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
