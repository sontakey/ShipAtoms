"""Review the delivery encodes at regular intervals, including both sides of the seam."""

from PIL import Image, ImageDraw, ImageFont

from .encode import decode
from .studio import font_path


def contact_sheet(movie, target, total=240):
    cols, rows = 4, 5
    w, h = 448, 252
    indices = {round(i * (total - 1) / (cols * rows - 1)) for i in range(cols * rows)}
    page = Image.new("RGB", (cols * w, rows * (h + 24)), "#11221d")
    labels = ImageDraw.Draw(page)
    font = ImageFont.truetype(font_path(mono=True), 13)
    count = 0
    for index, frame in enumerate(decode(movie, (w, h))):
        if index in indices:
            x, y = (count % cols) * w, count // cols * (h + 24)
            page.paste(frame, (x, y))
            labels.text((x + 8, y + h + 4), f"{index:03}    {index / 30:.2f} s", "#cbf7e3", font)
            count += 1
    if count != cols * rows:
        raise ValueError(f"Short preview: {movie}")
    page.save(target, quality=94)
