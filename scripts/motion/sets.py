"""Original miniature sets for the catalog's procedural short films.

Render once. A normal website build reuses the approved light passes. The
animation draws into the clear space above the floor of each miniature.
"""

import argparse
from math import cos, exp, pi, sin, tau
from pathlib import Path
from random import Random

from PIL import Image

from .room import room
from .ruview import background
from .studio import ROOT, Scene, render


def theatre(warm=False):
    s = Scene()
    for name, color, roughness, metal in [
        ("brass", "d69964", 0.29, 0.8),
        ("trim", "92a9b0", 0.22, 0.85),
        ("slate", "14252e", 0.55, 0.19),
        ("base", "203438", 0.36, 0.4),
        ("inset", "0e2026", 0.47, 0.15),
        ("wood", "a26139", 0.49, 0),
        ("paper", "d9d7c0", 0.64, 0),
    ]:
        s.paint(name, color, roughness, metal)
    s.paint("candle", "ffb157", emission=2.35)
    s.paint("mint", "68fbca", emission=1.85)
    s.paint("ice", "94e4ff", emission=1.7)
    s.nodes.append(
        {
            "type": "light",
            "shape": "environment",
            "color": [0.48, 0.73, 1],
            "energy": 0.19,
        }
    )
    s.area((0, 6, 4.7), (0, 0, 0), (7.5, 4), 176, "c4e6f9")
    s.area((-4.7, 5.6, -0.2), (0, 0, 0), (3, 2.5), 116, "ffbb76" if warm else "55abc8")
    s.area(
        (5.3, 3.1, -2.2), (0, 1.1, 0.5), (2.4, 2.2), 138, "69d9c0" if warm else "a39dff"
    )
    return s


def dais(s, radius, color="mint"):
    for r, y, h, finish in [
        (1.02, 0.055, 0.11, "base"),
        (1.013, 0.124, 0.028, "trim"),
        (1, 0.168, 0.06, "slate"),
        (0.974, 0.201, 0.006, color),
        (0.962, 0.216, 0.027, "inset"),
        (0.79, 0.231, 0.004, "trim"),
        (0.785, 0.235, 0.004, "inset"),
    ]:
        s.cylinder(finish, (0, y, 0), radius * r, h)
    for i in range(120):
        a = tau * i / 120
        pos = (radius * 0.902 * sin(a), 0.232, radius * 0.902 * cos(a))
        s.box(
            "trim" if i % 5 else color,
            pos,
            (0.012, 0.005, 0.132 if i % 5 == 0 else 0.056),
            0,
            (0, a, 0),
        )


def foundation(s, width=7.8, depth=4.75):
    b = s.box
    b("slate", (0, -0.222, 0), (width - 0.09, 0.36, depth - 0.09), 0.083)
    b("trim", (0, -0.119, 0), (width, 0.02, depth), 0.009)
    b("base", (0, -0.054, 0), (width, 0.108, depth), 0.024)


def studio():
    """Bent wood diffusers, illuminated fins and a sunken sound stage."""
    s = theatre(True)
    b = s.box
    foundation(s)
    for i in range(26):
        b(
            ["654637", "694b3d", "75513d", "73513c"][i % 4],
            (0, 0.005, -2.25 + 0.18 * i),
            (7.68, 0.014, 0.174),
            0.004,
        )
    b("slate", (0, 1.47, -2.29), (7.8, 2.94, 0.18), 0.06)
    b("brass", (0, 2.923, -2.28), (7.79, 0.037, 0.2), 0.013)
    for i in range(29):
        x = (i - 14) * 0.244
        h = 2.24 + 0.45 * cos(i / 2.38) ** 2
        b(
            "1b3437" if i % 2 else "223c3f",
            (x, 0.094 + h / 2, -2.15),
            (0.225, h, 0.116),
            0.043,
        )
    for sign in (-1, 1):
        for i in range(26):
            a = i / 25 * 1.69
            x = sign * (2.16 + 1.65 * sin(a))
            z = -0.35 - 1.65 * cos(a)
            h = 2.9 - 2.51 * (i / 25) ** 3
            b(
                "wood" if i % 3 else "9a5732",
                (x, h / 2, z),
                (0.071, h, 0.19),
                0.013,
                (0, -a * sign, 0),
            )
            if i in (1, 10, 18, 21):
                b(
                    "candle",
                    (x - sign * 0.109 * sin(a), h / 2, z + 0.109 * cos(a)),
                    (0.018, h - 0.148, 0.019),
                    0.004,
                )
        s.area(
            (sign * 2.76, 0.8, -0.37),
            (sign * 3.53, 1.4, -1.35),
            (0.18, 1.7),
            12,
            "ff9e51",
        )
        # The wings have the alternating profile of acoustic absorbers.
        for i in range(9):
            h = 0.33 + 0.55 * (0.5 + 0.5 * sin(2 * i)) + 0.75 * (i / 9) ** 1.4
            x, z = sign * (3.36 - i * 0.108), 0.35 - i * 0.134
            s.cylinder("brass", (x, h / 2, z), 0.075, h)
            s.cylinder("candle", (x, h + 0.006, z), 0.054, 0.012)
    dais(s, 2.11)
    s.area((0.1, 0.54, 0.1), (0, 0, 0), (2.6, 2.6), 8, "5fffc4")
    s.camera(12, 24, 11.85, (0, 1.21, 0))
    return s


def atrium(lab):
    """Stepped stone terraces underneath light fins or a ring of glass columns."""
    s = theatre()
    if lab:
        s.cylinder("base", (0, -0.192, 0), 3.83, 0.322)
        s.cylinder("trim", (0, -0.081, 0), 3.854, 0.042)
        s.cylinder("335360", (0, -0.009, 0), 3.799, 0.016)
    else:
        foundation(s, 8.23, 4.84)
        for x in range(-14, 15):
            for z in range(-7, 8):
                s.box(
                    "355361" if (x + z) % 2 else "395766",
                    (x * 0.277, 0.009, z * 0.31),
                    (0.273, 0.017, 0.306),
                    0.006,
                )
    for sign in (-1, 1):
        for i in range(18):
            angle = 0.04 + i * 0.101
            h = 1.06 + 1.32 * sin(angle * 1.77) ** 3 + 0.54 * cos(4 * angle) ** 2
            if lab:
                x = sign * 3.36 * sin(angle)
                z = -3.36 * cos(angle)
                h *= 1.02 - 0.90 * (i / 18) ** 4
                s.cylinder("587980", (x, h / 2, z), 0.143, h)
                s.cylinder("trim", (x, h + 0.016, z), 0.145, 0.032)
                s.cylinder("ice", (x, h + 0.034, z), 0.13, 0.005)
            else:
                x = sign * (0.35 + 3.44 * sin(angle))
                z = -1.76 + 1.81 * (1 - cos(angle))
                h = (0.48 + 0.94 * sin(angle * 1.37) + 1.5 * cos(7 * angle) ** 2) * (
                    1 - 0.58 * (i / 18) ** 5
                )
                s.box(
                    "365164",
                    (x, h / 2, z),
                    (0.147, h, 0.394),
                    0.03,
                    (0, -sign * angle, 0),
                )
                col = "ice" if sign < 0 else "mint"
                s.box(
                    col,
                    (x - 0.206 * sign * sin(angle), h / 2, z + 0.206 * cos(angle)),
                    (0.014, h - 0.06, 0.02),
                    0.004,
                )
        s.area(
            (sign * 2.26, 0.24, -0.75),
            (sign * 3.5, 2.5, -1.81),
            (0.8, 0.3),
            17,
            "59d9ff" if sign < 0 else "9c92ff",
        )
    if lab:
        for i in range(99):
            angle = (i - 49) * 0.026
            s.box(
                "ice" if i % 7 == 0 else "trim",
                (3.45 * sin(angle), 0.004, 3.45 * cos(angle)),
                (0.021, 0.012, 0.29 if i % 7 == 0 else 0.122),
                0,
                (0, angle, 0),
            )
    dais(s, 2.47 if lab else 2.08, "ice")
    s.camera(-13 if lab else 9, 24, 12.25, (0, 1.24, 0))
    return s


def bench():
    """A cutting mat surrounded by stock, filament, pencils and parts trays."""
    s = theatre(True)
    b = s.box
    foundation(s, 8.27, 5.1)
    b("754d36", (0, 0.017, 0), (8.21, 0.034, 5.04), 0.011)
    b("234340", (0, 0.054, 0), (5.65, 0.04, 4.485), 0.017)
    for i in range(29):
        b("4e786e", ((i - 14) * 0.19, 0.076, 0), (0.009, 0.002, 4.18))
    for i in range(23):
        b("4e786e", (0, 0.076, (i - 11) * 0.19), (5.32, 0.002, 0.009))
    # Pegboard, walnut lip, twin ledges.
    b("26393f", (0, 1.184, -2.46), (8.26, 2.368, 0.16), 0.064)
    b("wood", (0, 2.39, -2.462), (8.26, 0.06, 0.19), 0.017)
    for i in range(43):
        for j in range(12):
            s.cylinder(
                "0e1f23",
                ((i - 21) * 0.188, 0.16 + j * 0.191, -2.374),
                0.028,
                0.014,
                (pi / 2, 0, 0),
            )
    for sign in (-1, 1):
        x = 3.28 * sign
        b("wood", (x, 1.39, -2.095), (1.56, 0.071, 0.592), 0.014)
        b("candle", (x, 1.35, -1.858), (1.39, 0.011, 0.021), 0.004)
        s.area((x, 1.322, -1.938), (x, 0.01, -1.77), (1.38, 0.27), 3, "ff9f4e")
        for i, col in enumerate(["e69952", "1c5756", "be653c", "95b3b0"]):
            cx = x - 0.537 + i * 0.356
            for h, r, l, m in [
                (1.448, 0.171, 0.042, "base"),
                (1.613, 0.146, 0.297, col),
                (1.776, 0.171, 0.035, "trim"),
            ]:
                s.cylinder(m, (cx, h, -2.10), r, l)
            for j in range(8):
                s.cylinder(col, (cx, 1.495 + j * 0.033, -2.10), 0.152, 0.017)
        for z in [-0.115, 0.485, 1.085]:
            b("364d4b", (x, 0.145, z), (0.895, 0.222, 0.556), 0.027)
            b("112427", (x, 0.26, z), (0.802, 0.018, 0.466), 0.008)
            for i in range(4):
                r = 0.054 if sign > 0 else 0.062
                for j in range(2):
                    s.cylinder(
                        "brass" if sign > 0 else "trim",
                        (x - 0.30 + i * 0.198, 0.297, z - 0.113 + 0.226 * j),
                        r,
                        0.06,
                    )
                    s.cylinder(
                        "inset",
                        (x - 0.30 + i * 0.198, 0.33, z - 0.113 + 0.226 * j),
                        r * 0.52,
                        0.006,
                    )
    for j in range(3):
        s.cylinder(
            ["d47739", "e8aa56", "344e56"][j],
            (-3.31 + j * 0.176, 0.099, -1.19),
            0.061,
            1.44,
            (pi / 2, 0, 0),
        )
        s.cylinder(
            "paper", (-3.31 + j * 0.176, 0.099, -0.469), 0.053, 0.09, (pi / 2, 0, 0)
        )
    for i in range(5):
        b(
            "paper",
            (3.269, 0.1 + i * 0.112, -1.32),
            (0.995, 0.102, 1.37),
            0.019,
            (0, 0.115 * cos(i), 0),
        )
        b(
            "194545",
            (3.269, 0.155 + i * 0.112, -1.32),
            (1.03, 0.009, 1.4),
            0.003,
            (0, 0.115 * cos(i), 0),
        )
    b("trim", (0, 0.063, 2.337), (5.58, 0.023, 0.154), 0.007)
    for i in range(111):
        b(
            "base",
            (-2.69 + i * 0.049, 0.079, 2.32),
            (0.01, 0.01, 0.094 if i % 5 == 0 else 0.041),
        )
    # A warm task light picks out the work surface against the pegboard.
    b("brass", (0, 2.18, -2.255), (4.16, 0.117, 0.28), 0.035)
    b("candle", (0, 2.109, -2.155), (3.97, 0.035, 0.059), 0.012)
    s.area((0, 2.03, -2.075), (0, 0.1, -0.89), (4, 0.25), 13, "ffb86a")
    s.area((-2, 3, 3), (-3, 0, -0.85), (2.2, 3.1), 55, "ffdaa2")
    s.camera(15, 29, 12.48, (0, 1.04, 0))
    return s


def hills(sky):
    """A faceted alpine lake, wooded terraces, small houses and an observing dome."""
    s = theatre(True)
    rng = Random(976)
    foundation(s, 8.62, 4.69)
    s.paint("lake", "127786", 0.18, 0.35)
    s.box("lake", (0, 0.046, 0), (8.57, 0.092, 4.61), 0.044)

    def terrain(x, z):
        height = 0.28 - 0.55 * exp(-(((x - 0.52 * sin(z * 1.78)) / 0.81) ** 2))
        for cx, cz, r, h in [
            (-2.85, -1.27, 1.14, 1.46),
            (-1.7, -1.88, 0.86, 1.37),
            (2.8, -1.62, 1.04, 1.49),
            (1.73, -1.6, 0.75, 0.91),
            (3.31, 0.37, 1.01, 0.55),
            (-3.46, 0.6, 1.13, 0.53),
            (-2.33, 1.61, 0.68, 0.24),
        ]:
            height += h * exp(-((x - cx) ** 2 + (z - cz) ** 2) / r**2)
        return height * (0.72 if sky else 1)

    # Flat-shaded facets are batched by snow line. The back row meets the base.
    groups = {}
    for row in range(23):
        points = []
        for col in range(47):
            x, z = (col - 23) * 0.183, (row - 11) * 0.207
            edge = col in (0, 46) or row in (0, 22)
            if not edge:
                x += rng.uniform(-0.064, 0.064)
                z += rng.uniform(-0.065, 0.065)
            h = terrain(x, z)
            y = (
                0.066
                if edge
                else max(0.015, h + rng.uniform(-0.12, 0.12) * max(0.53, h))
            )
            points.append([x, y, z])
            if row and col:
                a, b, c, d = prev[col - 1], prev[col], points[-2], points[-1]
                for face in [(a, c, d), (a, d, b)]:
                    high = sum(v[1] for v in face) / 3
                    cold = high > (1.13 if sky else 1.57)
                    color = rng.choice(
                        ["b5d2d0", "e7e4d6"]
                        if cold
                        else ["39535c", "4b6264", "445e68"]
                        if high > 0.82
                        else ["23534a", "365e4b", "346b54", "386250"]
                    )
                    groups.setdefault(color, []).extend(face)
        prev = points
    for color, points in groups.items():
        s.add(
            s.mesh("land" + color, points, list(range(len(points)))), color, (0, 0, 0)
        )
    # The forest edge follows the shore.
    for i in range(193):
        x, z = rng.uniform(-3.98, 3.98), rng.uniform(-1.94, 1.99)
        h = terrain(x, z)
        if 0.157 < h < 0.88 and not (abs(x) < 2.21 and -0.85 < z < 0.83):
            height = rng.uniform(0.15, 0.54)
            color = rng.choice(["183936", "204e42", "508961", "235952"])
            s.lathe(
                color,
                (x, h - 0.087, z),
                [
                    (0, 0),
                    (0.061, 0),
                    (0.105, height * 0.39),
                    (0.076, height * 0.41),
                    (0.086, height * 0.54),
                    (0, height + 0.112),
                    (0, 0),
                ],
            )
    for x, z in [(-1.65, 0.23), (1.47, -0.19), (2.065, 0.5)]:
        y = terrain(x, z)
        s.box("b47648", (x, y + 0.078, z), (0.334, 0.307, 0.381), 0.012)
        for sign in [-1, 1]:
            s.box(
                "354348",
                (x + 0.1 * sign, y + 0.296, z),
                (0.272, 0.052, 0.469),
                0.009,
                (0, 0, -sign * 0.629),
            )
        for sign in [-1, 1]:
            s.box(
                "candle", (x + 0.076 * sign, y + 0.14, z + 0.196), (0.062, 0.092, 0.013)
            )
    if sky:
        x, z = 0.18, 0.67
        s.cylinder("slate", (x, 0.148, z), 0.739, 0.292)
        s.cylinder("paper", (x, 0.424, z), 0.607, 0.428)
        s.cylinder("candle", (x, 0.584, z), 0.619, 0.033)
        s.cylinder("trim", (x, 0.651, z), 0.65, 0.094)
        dome = [(0.61 * cos(i * pi / 36), 0.61 * sin(i * pi / 36)) for i in range(19)]
        s.lathe("b1c2c6", (x, 0.693, z), [(0, 0), *dome, (0, 0)])
        for i in range(22):
            a = i * 0.072
            s.box(
                "inset",
                (x, 0.693 + 0.615 * cos(a), z + 0.615 * sin(a)),
                (0.147, 0.021, 0.053),
                0.005,
                (a, 0, 0),
            )
    s.area((0, 3.1, -3.6), (0, 0.3, 0), (8, 1.5), 154, "71b8ff" if sky else "ffb259")
    s.camera(9 if sky else 14, 15 if sky else 27, 11.57, (0, 1.83 if sky else 1.35, 0))
    return s


SETS = {
    "acoustic": studio,
    "atrium": lambda: atrium(False),
    "bench": bench,
    "lab": lambda: atrium(True),
    "valley": lambda: hills(False),
    "sky": lambda: hills(True),
    "home": room,
}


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
        scene = SETS[name]()
        scene.write(
            src, (1440, 810) if args.draft else (2560, 1440), background="transparent"
        )
        render(src, out, samples=16 if args.draft else 128)
        with Image.open(out) as image:
            plate = background(image.convert("RGBA")).resize(
                (1440, 810), Image.Resampling.LANCZOS
            )
            plate.save(dest / (name + ".webp"), "WEBP", quality=88, method=6)
            plate.resize((632, 356)).save(dest / (name + "-proof.jpg"), quality=94)


if __name__ == "__main__":
    main()
