"""Composite a reviewed transparent Blender sequence for the shared footer."""

import sys
from pathlib import Path

import numpy as np
from PIL import Image

from .encode import decode, encode, webm
from .studio import ROOT

FRAMES = 300
MASTER = (1152, 800)
# Match the pool in Footer.module.css. The masked rim is free of moving tiles.
COLORS = {
    "day": ((220, 243, 234), (233, 244, 238)),
    "night": ((21, 70, 55), (15, 35, 30)),
}


def plates(theme, size):
    center, edge = COLORS[theme]
    x = np.linspace(-1, 1, size[0])[None, :]
    y = np.linspace(-1, 1, size[1])[:, None]
    blend = np.clip(np.hypot(x, y)[:, :, None], 0, 1)
    pool = Image.fromarray((center * (1 - blend) + edge * blend).astype("uint8"))

    def shadow(width, height, depth):
        alpha = np.exp(-((x / width) ** 2 + ((y - 0.75) / height) ** 2))
        layer = Image.new("RGBA", size, (3, 24, 17))
        layer.putalpha(Image.fromarray((depth * alpha).astype("uint8")))
        return layer

    ring = shadow(0.44, 0.13, 55)
    mark = shadow(0.26, 0.09, 42)
    return pool, ring, mark


def composite(path, theme, size):
    pool, ring, mark = plates(theme, size)
    for i in range(FRAMES):
        with Image.open(path / f"{i:04d}.png") as src:
            if src.size != MASTER or src.mode != "RGBA":
                raise ValueError(f"Expected a transparent full-size frame at {i}")
            left, top, right, bottom = src.getchannel("A").getbbox()
            if min(left, MASTER[0] - right) < 57 or min(top, MASTER[1] - bottom) < 32:
                raise ValueError(f"Frame {i} touches the CSS edge fade")
            frame = src.resize(size, Image.Resampling.LANCZOS)
        # Narrow the shadow as the tiles converge around the core.
        t = np.clip((min(i, FRAMES - i) - 28) / 96, 0, 1)
        shade = Image.blend(ring, mark, t * t * (3 - 2 * t))
        bg = pool.copy()
        bg.paste(shade, mask=shade.getchannel("A"))
        bg.paste(frame, mask=frame.getchannel("A"))
        yield bg


def main(directory):
    if ROOT / "public" in (directory, *directory.parents):
        raise ValueError("Review the renders outside public first")
    if len(list(directory.glob("*.png"))) != FRAMES:
        raise ValueError("Expected 300 frames at 30 fps")
    dest = directory / "output"
    dest.mkdir()
    # One transparent still is sufficient for both themes and all screen sizes.
    with Image.open(directory / "0000.png") as first:
        _, ring, _ = plates("day", MASTER)
        Image.alpha_composite(ring, first).save(dest / "footer-cast.webp", quality=92)
    proof = Image.new("RGB", (4 * 360, len(COLORS) * 250))
    for row, theme in enumerate(COLORS):
        for suffix, size, crf in [("", (864, 600), 25), ("-mobile", (576, 400), 27)]:
            movie = dest / f"footer-cast-{theme}{suffix}.mp4"
            frames = encode(movie, composite(directory, theme, size), size, 30, crf)
            ends = np.concatenate((frames[-5:], frames[:5]))
            delta = np.abs(np.diff(ends, axis=0)).mean(axis=(1, 2))
            if delta[4] > 1.5 * np.median(delta):
                raise ValueError(f"Check the loop seam for {movie.name}")
            # Keep a keyframe close to the splice on the smaller encode.
            webm(
                movie,
                size=size,
                crf=41 if suffix else 42,
                keyframe=74 if suffix else 90,
                speed=3,
            )
            if not suffix:
                samples = [0, 60, 150, 222]
                for i, frame in enumerate(decode(movie, (360, 250))):
                    if i in samples:
                        proof.paste(frame, (samples.index(i) * 360, row * 250))
    proof.save(directory / "footer-cast-review.webp", quality=91)


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
