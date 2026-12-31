"""Turn a physically aligned Vork opening take into a loop and a captioned guide."""

from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from .cad import ease
from .encode import encode
from .studio import font_path

SIZE = (1440, 810)
FPS = 30
FRAMES = 3 * FPS
CHAPTER = 3 * FPS
MINT = "#91e4bc"
WHITE = "#f1f6f4"


@lru_cache(maxsize=48)
def font(size):
    return ImageFont.truetype(font_path(), size)


def fit(text, size, width):
    for n in range(size, 13, -1):
        if font(n).getlength(text) <= width:
            return font(n)
    raise ValueError(f"Shorten the caption: {text}")


def mark(frame, name, steps, anchors, opacity):
    out = frame.copy()
    d = ImageDraw.Draw(out, "RGBA")
    d.text((50, 42), name, WHITE, font=fit(name, 38, 394), anchor="lt")
    d.text((52, 94), "CAD STUDY", "#acd3c0", font=font(18), anchor="lt")
    if opacity:
        overlay = Image.new("RGBA", out.size)
        d = ImageDraw.Draw(overlay)
        for i, (step, xy) in enumerate(zip(steps, anchors, strict=False)):
            x, y = xy
            sign = 1 if x > SIZE[0] / 2 else -1
            x2 = SIZE[0] - 48 if sign > 0 else 48
            label = step["label"]
            f = fit(label, 24, max(180, abs(x - x2) - 84))
            d.line([(x, y), (x + sign * 41, y + 36), (x2, y + 36)], fill="#88c2ab", width=2)
            d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=MINT, outline="#1f3733", width=2)
            d.text((x2, y + 20), label, WHITE, font=f, anchor="rb" if sign > 0 else "lb")
        out = Image.blend(
            out, Image.alpha_composite(out.convert("RGBA"), overlay).convert("RGB"), opacity
        )
    return out


def guide(frame, index, steps):
    # Reserve separate caption space to keep every model edge visible.
    top = 626
    pic = frame.resize((1112, top), Image.Resampling.LANCZOS)
    out = Image.new("RGB", SIZE, "#0e1719")
    side = (SIZE[0] - pic.width) // 2
    for end in (False, True):
        band = pic.crop((pic.width - 1 if end else 0, 0, pic.width if end else 1, top))
        out.paste(band.resize((side, top)), (SIZE[0] - side if end else 0, 0))
    out.paste(pic, (side, 0))
    d = ImageDraw.Draw(out)
    step = steps[index]
    for i in range(len(steps)):
        x1, x2 = round(i * 1440 / len(steps)), round((i + 1) * 1440 / len(steps))
        d.rectangle((x1, top, x2 - 4, top + 4), MINT if i <= index else "#294044")
    d.text((52, top + 47), f"{index + 1:02} / {len(steps):02}", MINT, font=font(25), anchor="lm")
    d.text((177, top + 44), step["title"], WHITE, font=fit(step["title"], 35, 872), anchor="lm")
    d.text((1386, top + 49), "ILLUSTRATIVE ORDER", "#b2c8c3", font=font(17), anchor="rm")
    text = step["instruction"]
    lines = []
    line = ""
    for word in text.split():
        candidate = (line + " " + word).strip()
        if font(26).getlength(candidate) > 1328:
            lines.append(line)
            line = word
        else:
            line = candidate
    lines.append(line)
    if len(lines) > 2 or any(font(26).getlength(line) > 1328 for line in lines):
        raise ValueError(f"Shorten the instruction: {text}")
    for i, line in enumerate(lines):
        d.text((52, top + 100 + 36 * i), line, "#cadaD6", font=font(26), anchor="lm")
    return out


def deliver(take, output, name, steps, anchors):
    files = sorted(take.glob("*.png"))
    if len(files) != FRAMES + 1:
        raise ValueError(f"Expected {FRAMES + 1} images, got {len(files)}")

    @lru_cache(maxsize=4)
    def still(i):
        with Image.open(files[i]) as image:
            return image.convert("RGB")

    def product():
        total = FRAMES * 2 + (2 * FPS if len(steps) > 1 else 0)
        for i in range(total):
            n = min(i, FRAMES, total - i)
            amount = ease((n / FRAMES - 0.76) / 0.15) if len(steps) > 1 else 0
            frame = mark(still(n), name, steps, anchors[n], amount)
            if i == 0:
                frame.save(output / "poster.webp", quality=93, method=6)
            elif i == FRAMES and len(steps) > 1:
                frame.save(output / "exploded.webp", quality=93, method=6)
            yield frame

    encode(output / "product.mp4", product(), SIZE, FPS, crf=19)
    if len(steps) == 1:
        return

    def tutorial():
        cuts = np.linspace(FRAMES, 0, len(steps))
        for index, end in enumerate(cuts):
            start = cuts[max(0, index - 1)]
            still(round(end)).save(output / f"step-{index + 1}.webp", quality=90, method=6)
            for i in range(CHAPTER):
                t = min(1, max(0, (i / FPS - 0.35) / 1.8))
                n = round(start * (1 - t) + end * t)
                yield guide(still(n), index, steps)

    encode(output / "assembly.mp4", tutorial(), SIZE, FPS, crf=19)
