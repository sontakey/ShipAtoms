"""Original, unbranded teaching miniatures. Coordinates in metres, Y up, Z toward the viewer.

Light the places where a signal will meet a surface. Projection in motionCamera.ts
uses the same orthographic camera as the plate, including for moving subjects.
"""

from math import atan2, cos, exp, hypot, pi, sin, sqrt, tau
from random import Random

from .studio import Scene

FACING = (pi / 2, 0, 0)
SIDE = (0, 0, pi / 2)
PALETTES = [
    ("293b42", "a06542", "d28a50", "6be4dc", "ffac61"),
    ("213349", "775553", "a3745c", "74c4ff", "fe8359"),
    ("1d4545", "a35635", "d87a49", "60e6c8", "ffc476"),
    ("3b333c", "975439", "d28d4e", "94ddff", "ff9755"),
    ("1a3647", "825145", "e38046", "7de2ff", "ec85aa"),
    ("213639", "98613e", "d59e62", "6edbf3", "ffab52"),
]


class Set(Scene):
    def __init__(self, variant):
        super().__init__()
        self.v = variant
        self.rng = Random(135 + variant)
        wall, wood, edge, cold, warm = PALETTES[variant % len(PALETTES)]
        self.cold, self.warm = cold, warm
        for name, color, rough, metal in [
            ("wall", wall, 0.6, 0),
            ("oak", wood, 0.42, 0),
            ("edge", edge, 0.39, 0),
            ("brass", "d69c59", 0.27, 0.82),
            ("gold", "f6ba72", 0.21, 0.86),
            ("nickel", "b8cbcc", 0.24, 0.81),
            ("silver", "d2e7ec", 0.34, 0.73),
            ("graphite", "2d404a", 0.34, 0.56),
            ("rubber", "142127", 0.87, 0),
            ("felt", "20373b", 0.97, 0),
            ("lacquer", "174644", 0.2, 0.18),
            ("ink", "0c171f", 0.36, 0.15),
            ("velvet", "192730", 0.8, 0.04),
            ("screen", "071a21", 0.28, 0.08),
            ("ivory", "e7dec4", 0.55, 0),
            ("clay", "d65e39", 0.46, 0.02),
            ("pool", "22ac95", 0.42, 0.15),
        ]:
            self.paint(name, color, rough, metal)
        for name, color, power in [
            ("blue", cold, 2.8),
            ("lamp", warm, 2.8),
            ("frost", "ddf7fa", 2.4),
            ("lit", "47ffb3", 2.3),
            ("amber", "ff8829", 2.6),
        ]:
            self.paint(name, color, 0.37, 0.05, emission=power)
        self.nodes.append(
            {
                "type": "light",
                "shape": "environment",
                "color": [0.49, 0.73, 1],
                "energy": 0.25,
            }
        )
        self.area((1, 6, 6), (0, 0.5, 0), (7.6, 4), 204, "e3f3fa")
        self.area((-4.6, 4.5, -0.5), (0, 1.1, 0), (2, 5), 134, cold)
        self.area((5.4, 3, -1.8), (0, 0.8, 0), (2, 3.2), 162, warm)

    def disc(self, finish, p, radius, depth=0.018):
        self.cylinder(finish, p, radius, depth, FACING)

    def rod(self, finish, a, b, radius):
        p = tuple((u + v) / 2 for u, v in zip(a, b))
        x, y, z = (v - u for u, v in zip(a, b))
        self.cylinder(
            finish, p, radius, sqrt(x * x + y * y + z * z), (atan2(hypot(x, z), y), atan2(x, z), 0)
        )

    def plinth(self, w=7.5, d=4.18, top="oak"):
        self.box("graphite", (0, -0.227, 0), (w - 0.096, 0.294, d - 0.096), 0.078)
        self.box("brass", (0, -0.15, 0), (w, 0.022, d), 0.01)
        self.box("velvet", (0, -0.084, 0), (w, 0.11, d), 0.031)
        self.box(top, (0, -0.03, 0), (w - 0.045, 0.06, d - 0.045), 0.026)

    def pad(self, x, z, radius, glow="lit"):
        # The central face is at y = .13.
        self.lathe(
            "graphite",
            (x, 0, z),
            [
                (0, 0),
                (0.93 * radius, 0),
                (radius, 0.032),
                (radius, 0.092),
                (0.95 * radius, 0.126),
                (0, 0.126),
            ],
        )
        self.cylinder("nickel", (x, 0.085, z), 1.002 * radius, 0.012)
        self.cylinder(glow, (x, 0.127, z), radius * 0.9, 0.004)
        self.cylinder("ink", (x, 0.129, z), radius * 0.876, 0.002)
        for i in range(36):
            a = i * tau / 36
            self.box(
                "brass" if i % 3 else glow,
                (x + 0.79 * radius * sin(a), 0.131, z + 0.79 * radius * cos(a)),
                (0.012, 0.002, 0.04 if i % 3 else 0.085),
                0,
                (0, a, 0),
            )

    def rear(self, h=2.9):
        self.box("wall", (0, h / 2, -1.99), (7.5, h, 0.16), 0.037)
        self.box("brass", (0, h + 0.012, -1.99), (7.48, 0.024, 0.159), 0.008)
        self.box("ink", (0, 0.08, -1.87), (7.44, 0.16, 0.08), 0.013)
        self.box("edge", (0, h - 0.113, -1.858), (7.36, 0.14, 0.114), 0.018)
        self.box("lamp", (0, h - 0.195, -1.804), (7.16, 0.019, 0.03), 0.004)
        self.area((0.1, h - 0.24, -1.67), (0.1, 0.6, -1.94), (6.9, 0.12), 17, self.warm)

    def window(self, h=2.9):
        b = self.box
        b("wall", (-3.676, h / 2, 0.058), (0.148, h, 3.94), 0.026)
        b("brass", (-3.676, h + 0.012, 0.055), (0.147, 0.024, 3.958), 0.007)
        b("ink", (-3.55, 1.53, -0.29), (0.14, 1.962, 2.83), 0.034)
        self.paint("dusk", "6ba2c1", emission=0.52)
        b("dusk", (-3.47, 1.54, -0.29), (0.018, 1.792, 2.669))
        for i in range(20):
            h2 = self.rng.uniform(0.15, 0.86)
            b("314657", (-3.455, 0.65 + h2 / 2, -1.55 + i * 0.132), (0.014, h2, 0.134))
            for j in range(1, int(h2 / 0.13)):
                if self.rng.random() < 0.36:
                    b("lamp", (-3.442, 0.65 + j * 0.12, -1.55 + i * 0.132), (0.012, 0.037, 0.05))
        for i in [-1.62, -0.72, 0.18, 1.055]:
            b("graphite", (-3.417, 1.53, i), (0.076, 1.82, 0.04), 0.008)
        for j in range(6):
            b("364e53", (-3.362, 2.44 - j * 0.101, -0.29), (0.127, 0.026, 2.825), 0.009, (0, 0, -0.23))
        b("oak", (-3.44, 0.60, -0.29), (0.32, 0.091, 2.975), 0.012)
        self.area((-3.252, 1.54, -0.29), (2, 0.92, 0.1), (2.38, 1.51), 28, self.cold)

    def slats(self, x, width, h=2.64, base=0.15):
        count = round(width / 0.113)
        for k in range(count):
            self.box(
                "oak" if k % 5 else "edge",
                (x + ((k + 0.5) / count - 0.5) * width, base + h * 0.5, -1.859),
                (0.064, h, 0.096),
                0.008,
            )

    def shelf(self, x, y, width):
        self.box("oak", (x, y - 0.048, -1.663), (width, 0.096, 0.494), 0.018)
        self.box("lamp", (x, y - 0.101, -1.47), (width - 0.124, 0.013, 0.018), 0.003)
        self.area((x, y - 0.117, -1.421), (x, y - 0.72, -1.81), (width - 0.12, 0.15), 3.3, self.warm)
        cursor = x - width / 2 + 0.05
        while cursor < x + width / 2 - 0.19:
            h = self.rng.uniform(0.29, 0.55)
            w = self.rng.uniform(0.059, 0.135)
            c = self.rng.choice(["ivory", "clay", "1b4548", "4d7782", "dca957", "697d68", "642f28"])
            self.box(c, (cursor + w / 2, y + h / 2, -1.666), (w, h, 0.304), 0.009)
            if self.rng.random() < 0.63:
                self.box("brass", (cursor + w / 2, y + 0.082, -1.512), (w * 0.7, 0.016, 0.006))
            cursor += w + 0.009

    def print(self, x, y, w, h):
        b = self.box
        b("brass", (x, y, -1.83), (w, h, 0.115), 0.02)
        b("ivory", (x, y, -1.768), (w - 0.048, h - 0.048, 0.014))
        self.disc("clay", (x - 0.173 * w, y + 0.082 * h, -1.753), 0.243 * h, 0.009)
        for i in range(7):
            b("lacquer", (x + (0.049 + i * 0.05) * w, y, -1.751), (0.03 * w, h * 0.69, 0.01))
        b("velvet", (x - 0.19 * w, y - 0.187 * h, -1.743), (0.399 * w, 0.135 * h, 0.011))
        b("edge", (x - 0.19 * w, y - 0.29 * h, -1.743), (0.399 * w, 0.054 * h, 0.011))

    def speaker(self, x, z, wide=0.62):
        b = self.box
        h = wide * 1.6
        b("oak", (x, h / 2, z), (wide, h, wide * 0.75), 0.05)
        b("graphite", (x, h / 2, z + wide * 0.374), (wide * 0.94, h * 0.96, 0.026), 0.013)
        for y, r in [(0.35, 0.389), (0.77, 0.19)]:
            for mat, r2, d in [
                ("brass", 1, 0.412),
                ("ink", 0.934, 0.442),
                ("felt", 0.729, 0.465),
                ("graphite", 0.381, 0.481),
            ]:
                self.disc(mat, (x, y * h, z + wide * d), wide * r * r2, wide * 0.05)

    def panel(self, x, y, z, w, h):
        self.box("graphite", (x, y, z), (w + 0.202, h + 0.202, 0.193), 0.074)
        self.box("nickel", (x, y, z + 0.097), (w + 0.114, h + 0.114, 0.022), 0.01)
        self.box("ink", (x, y, z + 0.117), (w + 0.09, h + 0.09, 0.025), 0.011)
        self.box("screen", (x, y, z + 0.136), (w, h, 0.022), 0.01)


def microphone(s, x, z, style=0):
    # Three stylized studio sculptures, with an isolated, turned stand.
    finish = ["silver", "brass", "graphite"][style % 3]
    s.lathe(
        "graphite",
        (x, 0, z),
        [(0, 0), (0.552, 0), (0.568, 0.028), (0.568, 0.073), (0.535, 0.123), (0.275, 0.157), (0, 0.157)],
    )
    s.cylinder("brass", (x, 0.085, z), 0.565, 0.014)
    s.cylinder("ink", (x, 0.219, z), 0.202, 0.126)
    s.cylinder("nickel", (x, 0.499, z), 0.088, 0.44)
    s.cylinder("brass", (x, 0.702, z), 0.145, 0.105)
    y = 1.662
    for sign in [-1, 1]:
        s.box(finish, (x + 0.464 * sign, 1.253, z), (0.087, 1.004, 0.181), 0.036)
        s.cylinder("graphite", (x + 0.449 * sign, y, z), 0.107, 0.252, SIDE)
        s.cylinder("brass", (x + 0.562 * sign, y, z), 0.078, 0.079, SIDE)
        s.cylinder("nickel", (x + 0.609 * sign, y, z), 0.056, 0.022, SIDE)
    s.box(finish, (x, 0.776, z), (1.014, 0.119, 0.181), 0.045)
    if style % 3 == 0:
        s.box(finish, (x, 1.779, z), (0.758, 1.454, 0.65), 0.239)
        s.box("ink", (x, 1.852, z + 0.286), (0.586, 1.025, 0.125), 0.062)
        for i in range(10):
            s.box(finish, (x, 1.427 + i * 0.096, z + 0.328), (0.6, 0.046, 0.083), 0.022)
        s.box("brass", (x, 1.85, z + 0.371), (0.094, 1.052, 0.029), 0.014)
        for sign in [-1, 1]:
            for i in range(10):
                s.box("ink", (x + sign * 0.378, 1.431 + i * 0.094, z), (0.013, 0.047, 0.238), 0.006)
        s.disc("lit", (x, 1.188, z + 0.288), 0.038, 0.017)
    else:
        s.lathe(
            finish,
            (x, 1.061, z),
            [
                (0, 0),
                (0.25, 0),
                (0.31, 0.058),
                (0.316, 0.182),
                (0.316, 0.642),
                (0.351, 0.698),
                (0.351, 0.73),
                (0, 0.73),
            ],
        )
        s.lathe(
            "rubber",
            (x, 1.79, z),
            [(0, 0), (0.325, 0), (0.325, 0.48), (0.31, 0.602), (0.239, 0.69), (0.155, 0.742), (0, 0.756)],
        )
        for i in range(23):
            end = 0.748 * (i + 1) / 24
            radius = 0.333 if end < 0.48 else 0.33 * sqrt(max(0.01, 1 - ((end - 0.48) / 0.282) ** 2))
            s.cylinder(finish, (x, 1.79 + end, z), radius, 0.014)
        for i in range(21):
            a = i * tau / 21
            s.cylinder(finish, (x + 0.33 * cos(a), 2.036, z + 0.33 * sin(a)), 0.008, 0.49)
        for j in [1.175, 1.77, 2.243]:
            s.cylinder("brass", (x, j, z), 0.339, 0.032)
        s.disc("blue", (x, 1.418, z + 0.317), 0.034)
    s.area((x - 0.43, 2.38, z + 0.84), (x, 1.73, z), (0.32, 1.24), 6.6, "e9feff")
    s.area((x - 0.98, 1.84, z - 0.82), (x, 1.79, z), (0.43, 1.4), 7.3, s.warm)


def rack(s, x, z):
    b = s.box
    b("ink", (x, 1.14, z), (1.156, 2.28, 0.83), 0.055)
    for dx in [-0.53, 0.53]:
        b("nickel", (x + dx, 1.14, z + 0.417), (0.044, 2.19, 0.042), 0.014)
    for k in range(8):
        y = 0.185 + 0.271 * k
        b("graphite", (x, y, z + 0.417), (0.982, 0.239, 0.086), 0.018)
        for j in range(10):
            b("rubber", (x - 0.39 + j * 0.058, y, z + 0.463), (0.023, 0.129, 0.011))
        for j in range(3):
            s.disc("lit" if (k + j) % 3 else "amber", (x + 0.26 + j * 0.073, y, z + 0.472), 0.018, 0.006)


def speech(s):
    s.plinth(top="felt")
    s.rear()
    if s.v % 3 != 1:
        s.window()
    else:
        for i in range(8):
            s.box("felt", (-3.618, 1.45, -1.64 + i * 0.41), (0.14, 2.9, 0.39), 0.052)
    if s.v in (3, 5):
        for y in [0.28, 0.984, 1.708]:
            s.shelf(-1.98, y, 2.94)
        s.print(0.516, 1.86, 1.68, 1.2)
        s.slats(2.565, 1.879)
    elif s.v in (2, 4):
        for i in range(11):
            x = -3.175 + i * 0.59
            s.box("felt" if i % 2 else "velvet", (x, 1.42, -1.806), (0.563, 2.429, 0.158), 0.066)
            if i % 3 == 1:
                s.box("blue", (x + 0.284, 1.422, -1.79), (0.021, 2.303, 0.053))
        for i in range(5):
            s.box("oak", (-2.964 + i * 0.23, 1.452, -1.653), (0.088, 2.23, 0.095), 0.014)
    else:
        s.slats(-2.45, 1.895)
        s.slats(2.46, 2.11)
        s.print(-0.096, 1.826, 2.024, 1.287)
        s.shelf(-0.158, 0.365, 2.374)
    b = s.box
    for z in [1.924, 1.968]:
        b("brass", (0, 0.001, z), (7.279, 0.002, 0.012))
    for k in range(18):
        x = -1.23 + k * 0.18
        b(
            "edge" if k % 3 == 0 else "oak",
            (x, 0.001, 1.83),
            (0.014, 0.002, 0.067 if k % 3 == 0 else 0.029),
        )
    s.pad(-1.95, 0.58, 1.084)
    s.area((-1.95, 0.86, 0.58), (-1.95, 0, 0.58), (1.64, 1.45), 11, s.cold)
    microphone(s, 0.52, 0.58, s.v)
    if s.v in (1, 3):
        s.panel(2.529, 1.43, -0.175, 1.814, 1.146)
        s.cylinder("silver", (2.529, 0.465, -0.177), 0.094, 0.812)
        b("graphite", (2.529, 0.046, -0.177), (1.204, 0.092, 0.621), 0.034)
        s.speaker(3.062, 0.779, 0.605)
    elif s.v in (2, 4):
        rack(s, 2.612, -0.382)
        s.speaker(2.858, 0.917, 0.563)
    else:
        s.speaker(2.652, -0.83, 1.28)
        b("graphite", (2.413, 0.111, 0.832), (1.987, 0.222, 1.45), 0.065)
        b("velvet", (2.413, 0.237, 0.832), (1.874, 0.043, 1.327), 0.016)
        for i in range(9):
            x = 1.642 + i * 0.194
            for j in range(3):
                b("lit" if j < 2 else "amber", (x, 0.263, 0.335 + j * 0.084), (0.123, 0.009, 0.041))
            b("ink", (x, 0.262, 0.959), (0.044, 0.011, 0.723))
            b(
                "ivory" if i % 4 else "clay",
                (x, 0.301, 0.681 + s.rng.random() * 0.542),
                (0.131, 0.081, 0.14),
                0.017,
            )
    s.speaker(-2.774, -1.089, 0.62)
    s.area((-0.83, 3.07, 1.614), (1.43, 0.132, -0.329), (1.676, 2.37), 22, "ffd8aa")


def record(s):
    # A recessed display, loudspeakers and one tactile input along the front.
    s.plinth()
    s.rear()
    if s.v in (0, 3):
        s.window()
    for sign in [-1, 1]:
        s.slats(sign * 2.82, 1.48)
        s.speaker(sign * 2.689, -0.027, 1.398)
        s.area((sign * 2.406, 2.686, 1.22), (sign * 2.689, 1, 0.154), (1.19, 0.51), 6.4, s.warm)
    b = s.box
    s.panel(0, 1.685, -1.013, 3.64, 1.566)
    b("graphite", (0, 0.669, -1.131), (1.562, 0.22, 0.263), 0.035)
    b("rubber", (0, 0.0798, -1.44), (3.818, 0.16, 0.656), 0.042)
    b("ink", (0, 0.357, -1.44), (3.79, 0.021, 0.626))
    for i in range(2):
        b("graphite", (0, 0.255 + i * 0.209, -1.44), (3.866, 0.191, 0.698), 0.038)
        for j in range(19):
            s.disc("amber" if j > 14 else "lit", (-1.593 + 0.151 * j, 0.255 + i * 0.209, -1.089), 0.021)
        s.disc("nickel", (1.552, 0.255 + i * 0.209, -1.078), 0.078, 0.039)
    b("graphite", (0, 0.154, 0.502), (3.923, 0.308, 2.457), 0.077)
    if s.v in (1, 3):
        b("velvet", (0, 0.336, 0.518), (3.674, 0.056, 2.24), 0.025)
        for k in range(21):
            x = (k - 10) * 0.163
            b("ivory", (x, 0.41, 1.004), (0.154, 0.092, 1.135), 0.015)
            if k % 7 not in [2, 6]:
                b("ink", (x + 0.082, 0.513, 0.765), (0.088, 0.114, 0.643), 0.012)
            s.cylinder("silver" if k % 5 else "clay", (x, 0.441, -0.235), 0.062, 0.154)
            b("amber" if k % 3 else "blue", (x, 0.367, 0.034), (0.106, 0.007, 0.043))
        for sign in [-1, 1]:
            b("edge", (sign * 1.902, 0.397, 0.493), (0.128, 0.178, 2.405), 0.031)
    else:
        b("oak", (0, 0.331, 0.52), (3.841, 0.046, 2.388), 0.021)
        x, z = -0.435, 0.499
        for y, r, h, f in [
            (0.409, 1.104, 0.11, "graphite"),
            (0.474, 1.11, 0.02, "silver"),
            (0.502, 1.115, 0.036, "ink"),
            (0.532, 1.069, 0.024, "rubber"),
            (0.546, 0.362, 0.004, "clay"),
            (0.578, 0.05, 0.06, "brass"),
        ]:
            s.cylinder(f, (x, y, z), r, h)
        for i in range(4):
            s.cylinder("silver", (1.128 + i * 0.17, 0.406, 1.402), 0.072, 0.104)
        s.cylinder("graphite", (1.389, 0.503, -0.358), 0.245, 0.298)
        s.cylinder("gold", (1.389, 0.683, -0.358), 0.206, 0.062)
        s.rod("silver", (1.389, 0.708, -0.358), (0.858, 0.707, 0.715), 0.049)
        s.ball("silver", (0.858, 0.707, 0.715), (0.053, 0.053, 0.053))
        s.rod("silver", (0.858, 0.707, 0.715), (0.329, 0.708, 0.899), 0.05)
        b("graphite", (0.26, 0.668, 0.933), (0.323, 0.163, 0.165), 0.021, (0, 0.294, 0))
        s.cylinder("gold", (0.182, 0.566, 0.949), 0.016, 0.044)
    for sign in [-1, 1]:
        x = 2.756 * sign
        b("ink", (x, 0.116, 1.256), (1.191, 0.232, 1.031), 0.045)
        for j in range(4):
            for k in range(4):
                b(
                    "lamp" if (k + j) % 7 == 0 else "graphite",
                    (x + (k - 1.5) * 0.266, 0.259, 0.919 + j * 0.222),
                    (0.235, 0.054, 0.187),
                    0.025,
                )


def network(s):
    # Two facing banks, a visible cross-connect and a central optical table.
    b = s.box
    s.plinth(top="ink")
    s.nodes[-1]["translation"] = (0, -0.043, 0)
    for i in range(15):
        for j in range(8):
            b("graphite", ((i - 7) * 0.488, -0.006, (j - 3.5) * 0.481), (0.481, 0.012, 0.474), 0.005)
    b("wall", (0, 1.523, -1.981), (7.463, 3.046, 0.134), 0.057)
    for sign in [-1, 1]:
        for k in range(3):
            x = sign * (3.585 - k * 0.114)
            b("nickel" if k == 0 else "graphite", (x, 1.451, -1.861), (0.079, 2.9, 0.111), 0.019)
        for i in range(2):
            x = sign * (1.579 + i * 1.19)
            rack(s, x, -1.254)
            b("brass", (x, 2.346, -1.254), (1.14, 0.101, 0.826), 0.026)
            b("blue" if sign < 0 else "lamp", (x, 2.408, -0.964), (0.999, 0.023, 0.104), 0.011)
        b("graphite", (sign * 2.78, 0.271, 0.645), (1.332, 0.542, 1.298), 0.07)
        b("ink", (sign * 2.78, 0.81, 0.645), (0.864, 0.568, 0.864), 0.006)
        for i in range(7):
            b(
                "nickel" if i % 2 else "ink",
                (sign * 2.78, 0.572 + 0.075 * i, 0.645),
                (1.146, 0.068, 1.122),
                0.018,
            )
        b("graphite", (sign * 2.78, 1.116, 0.645), (1.258, 0.126, 1.208), 0.042)
        b("blue" if sign < 0 else "lit", (sign * 2.78, 1.18, 0.645), (0.824, 0.012, 0.776), 0.004)
        for j in range(6):
            b(
                "amber" if j % 3 else "lit",
                (sign * 2.78 - 0.427 + 0.162 * j, 0.249, 1.298),
                (0.091, 0.042, 0.007),
            )
        s.area((sign * 2.78, 1.54, 0.716), (sign * 2.78, 0.71, 0.655), (1, 0.92), 6, s.cold)
        s.area(
            (sign * 2.27, 2.67, -0.11),
            (sign * 1.9, 1.62, -1.62),
            (1.72, 0.28),
            14,
            s.cold if sign < 0 else s.warm,
        )
    if s.v % 2:
        for i in range(17):
            x = (i - 8) * 0.283
            b("nickel", (x, 2.664, -1.852), (0.01, 0.634, 0.111))
            b("blue" if i % 3 else "lamp", (x, 2.656, -1.817), (0.04, 0.467, 0.071))
    else:
        for y in [2.68, 2.799]:
            b("lamp" if y < 2.7 else "blue", (0, y, -1.89), (6.84, 0.041, 0.023), 0.009)
    for j in range(7):
        b("graphite", ((j - 3) * 0.238, 1.322, -1.68), (0.212, 2.544, 0.30), 0.036)
    s.pad(0, 0.221, 1.452, "blue" if s.v % 2 else "lit")
    s.area((0, 1.55, 0.21), (0, 0.1, 0.21), (2, 1.76), 14, s.cold)
    for side in [-1, 1]:
        for j in range(4):
            z = 1.632 + j * 0.085
            b("brass", (side * 1.482, 0.018, z), (2.968, 0.009, 0.022), 0.004)


def companion(s):
    # Abstract theatre. The puppet is drawn live on the turntable.
    b = s.box
    s.plinth(top="oak")
    s.rear()
    if s.v == 0 or s.v == 1:
        s.window()
    if s.v % 2 == 0:
        for x in [-2.54, 2.54]:
            s.slats(x, 2.05)
            for y in [0.25, 1, 1.76]:
                s.shelf(x, y, 1.77)
    else:
        s.slats(0, 2.7)
        for sign in [-1, 1]:
            x = 2.494 * sign
            s.print(x, 1.669, 1.63, 1.283)
            s.shelf(x, 0.292, 1.812)
    s.pad(0, 0.348, 1.58, "blue" if s.v % 2 else "lit")
    s.area((0, 1.12, 0.345), (0, 0.12, 0.344), (2.04, 1.84), 17, s.cold)
    if s.v in (0, 2):
        microphone(s, -2.562, 0.543, s.v)
    else:
        s.speaker(-2.671, -0.17, 1.159)
        for i in range(4):
            x = -3.18 + 0.311 * i
            h = 0.166 + 0.42 * abs(sin(i * 1.44))
            s.cylinder("graphite", (x, h / 2, 1.071), 0.143, h)
            s.cylinder("blue", (x, h + 0.012, 1.071), 0.127, 0.024)
    if s.v in (0, 3):
        s.speaker(2.73, -0.25, 1.198)
    else:
        s.panel(2.661, 1.428, -0.401, 1.502, 1.009)
        s.cylinder("nickel", (2.661, 0.47, -0.402), 0.094, 0.838)
        b("graphite", (2.661, 0.061, -0.403), (1.239, 0.122, 0.689), 0.036)
    # A bank of sprung switches.
    b("graphite", (2.654, 0.15, 1.075), (1.55, 0.3, 1.231), 0.051)
    for i in range(4):
        for j in range(3):
            x, z = 2.13 + 0.349 * i, 0.686 + 0.354 * j
            b("ink", (x, 0.317, z), (0.321, 0.034, 0.331), 0.015)
            b(
                "clay" if (i == 3 and j != 1) else "ivory" if j == 0 else "edge",
                (x, 0.394, z),
                (0.29, 0.139, 0.303),
                0.042,
            )
            b("lit" if (i + j) % 2 else "lamp", (x, 0.466, z - 0.076), (0.091, 0.007, 0.037), 0.003)
    s.area((1.23, 2.61, 1.115), (2.631, 0.161, 0.543), (0.698, 1.233), 12, s.warm)


def captions(s):
    s.plinth()
    s.rear()
    if s.v in (0, 3):
        s.window()
    for x in [-2.704, 2.704]:
        if s.v % 2:
            for y in [0.22, 0.957, 1.743]:
                s.shelf(x, y, 1.793)
        else:
            s.slats(x, 1.836)
    b = s.box
    # In a transcription the mic is the input, in speech synthesis a reel
    # carries words to a speaker. Both use a mechanical typesetting desk.
    synth = s.v >= 2
    if synth:
        x, z = -2.665, -0.237
        b("graphite", (x, 1, z), (1.444, 2, 0.633), 0.061)
        b("velvet", (x, 1, z + 0.32), (1.35, 1.921, 0.046), 0.022)
        for j in range(2):
            y = 0.557 + j * 0.885
            for mat, r, d in [
                ("brass", 0.429, 0.367),
                ("ink", 0.387, 0.404),
                ("nickel", 0.24, 0.452),
                ("graphite", 0.093, 0.493),
            ]:
                s.disc(mat, (x, y, z + d), r, 0.073)
        for side in [-1, 1]:
            for j in range(2):
                s.disc("gold", (x + 0.541 * side, 0.433 + j * 1.141, z + 0.372), 0.053, 0.064)
    else:
        microphone(s, -2.681, 0.353, s.v + 1)
    s.speaker(2.69, -0.167, 1.325)
    s.panel(0, 1.711, -0.692, 3.503, 1.662)
    b("nickel", (0, 0.473, -0.697), (0.58, 0.696, 0.151), 0.031)
    b("graphite", (0, 0.083, -0.665), (1.698, 0.166, 0.663), 0.047)
    b("graphite", (0, 0.169, 0.972), (3.856, 0.338, 1.634), 0.092)
    b("lacquer", (0, 0.343, 0.972), (3.758, 0.047, 1.572), 0.023)
    for j in range(4):
        for i in range(12):
            if j == 3 and 3 <= i < 9:
                continue
            x = (i - 5.5) * 0.295
            z = 0.489 + j * 0.318
            s.cylinder("ink", (x, 0.413, z), 0.127, 0.094)
            s.cylinder("brass", (x, 0.476, z), 0.113, 0.032)
            s.cylinder("ivory" if (i + j) % 4 else "clay", (x, 0.501, z), 0.098, 0.019)
            b("ink", (x, 0.512, z), (0.052, 0.003, 0.014))
    b("brass", (0, 0.416, 1.452), (1.636, 0.109, 0.249), 0.036)
    b("ivory", (0, 0.479, 1.452), (1.58, 0.04, 0.195), 0.018)
    for i in range(2):
        x = 2.511 + 0.369 * i
        s.cylinder("graphite", (x, 0.091, 1.091), 0.176, 0.182)
        s.cylinder("lamp", (x, 0.202, 1.091), 0.158, 0.043)
        s.cylinder("brass", (x, 0.27, 1.091), 0.169, 0.094)
    s.area((0.296, 2.339, 1.81), (0, 0.343, 0.971), (2.73, 0.592), 12, s.warm)


def spool(s, x, y, z, r, color):
    s.cylinder("rubber", (x, y + r * 0.086, z), r, r * 0.172)
    s.cylinder(color, (x, y + 0.755 * r, z), r * 0.838, 1.166 * r)
    for i in range(13):
        s.cylinder(color, (x, y + r * (0.22 + i * 0.088), z), r * 0.876, 0.044 * r)
    s.cylinder("graphite", (x, y + 1.411 * r, z), r, 0.168 * r)
    s.cylinder("nickel", (x, y + 1.501 * r, z), r * 0.515, 0.018 * r)
    s.cylinder("ink", (x, y + 1.514 * r, z), r * 0.361, 0.016 * r)


def tray(s, x, z):
    s.box("graphite", (x, 0.105, z), (1.214, 0.21, 0.752), 0.033)
    s.box("rubber", (x, 0.221, z), (1.12, 0.022, 0.655), 0.009)
    for j in range(4):
        for k in range(2):
            e = x + (j - 1.5) * 0.266
            m = z + (k - 0.5) * 0.303
            s.cylinder("brass" if j > 1 else "silver", (e, 0.282, m), 0.109, 0.102)
            s.cylinder("rubber", (e, 0.335, m), 0.056, 0.006)


def factory(s, h, wood=False):
    # Side bays hold stock and keep the central work volume uncluttered.
    b = s.box
    s.plinth(w=7.94, d=4.46, top="oak" if wood else "graphite")
    b("wall", (0, h / 2, -2.136), (7.921, h, 0.18), 0.047)
    b("edge" if wood else "brass", (0, h + 0.018, -2.14), (7.91, 0.036, 0.184), 0.012)
    for i in range(36):
        for j in range(round(h / 0.214) - 1):
            s.disc("rubber", ((i - 17.5) * 0.212, 0.203 + j * 0.212, -2.042), 0.029, 0.011)
    for sign in [-1, 1]:
        x = sign * 3.184
        for j in range(2):
            y = 0.172 + j * 0.955
            b("oak" if wood else "graphite", (x, y - 0.064, -1.642), (1.442, 0.128, 0.81), 0.021)
            for k in [-1, 1]:
                spool(
                    s,
                    x + 0.351 * k,
                    y,
                    -1.65,
                    0.316,
                    ["clay", "pool", "ivory", "d89b39", "456fa9", "b95574"][(s.v + j * 2 + k + sign) % 6],
                )
            b("lamp", (x, y - 0.139, -1.273), (1.381, 0.024, 0.03), 0.005)
            s.area((x, y + 0.599, -1.249), (x, y + 0.147, -1.681), (1.186, 0.187), 3.6, s.warm)
        b("ink", (x, 1.773, -1.984), (1.385, 0.155, 0.127), 0.023)
        for j in range(13):
            b(
                "blue" if j < 8 else "amber",
                (x + (j - 6) * 0.093, 1.776, -1.914),
                (0.057, 0.064, 0.016),
                0.006,
            )
        tray(s, x, 1.312)
        if sign == 1:
            for k in range(3):
                b(
                    "ivory",
                    (x, 0.042 + k * 0.088, -0.217),
                    (1.092, 0.084, 1.423),
                    0.014,
                    (0, 0.073 * cos(k * 3), 0),
                )
                b(
                    "lacquer",
                    (x, 0.086 + k * 0.088, -0.217),
                    (1.123, 0.007, 1.447),
                    0.003,
                    (0, 0.073 * cos(k * 3), 0),
                )
        else:
            for i in range(5):
                x2 = x + (i - 2) * 0.218
                s.cylinder(
                    ["edge", "nickel", "brass", "pool", "clay"][i],
                    (x2, 0.092, -0.206),
                    0.092,
                    1.48,
                    FACING,
                )
                s.cylinder("ivory", (x2, 0.092, 0.587), 0.088, 0.106, FACING)
                s.cylinder("graphite", (x2, 0.092, -0.893), 0.098, 0.038, FACING)
    b("brass", (0, h - 0.168, -1.969), (4.476, 0.144, 0.156), 0.025)
    b("frost", (0, h - 0.243, -1.941), (4.356, 0.019, 0.087), 0.004)
    s.area((0, h - 0.28, -1.858), (0, 0.144, -1.13), (4.399, 0.174), 12, s.cold)


def bed(s):
    b = s.box
    b("ink", (0, 0.093, 0.13), (4.848, 0.186, 3.822), 0.068)
    b("nickel", (0, 0.194, 0.13), (4.886, 0.038, 3.862), 0.017)
    b("lacquer", (0, 0.238, 0.13), (4.817, 0.05, 3.782), 0.022)
    for j in range(-12, 13):
        b("447674", (j * 0.185, 0.264, 0.13), (0.009, 0.002, 3.373))
    for j in range(-9, 10):
        b("447674", (0, 0.264, 0.13 + j * 0.185), (4.44, 0.002, 0.009))
    for i in range(91):
        b(
            "gold" if i % 5 else "lamp",
            ((i - 45) * 0.049, 0.265, 1.911),
            (0.013, 0.004, 0.104 if i % 5 == 0 else 0.065),
        )
    for sign in [-1, 1]:
        for z in [-1.57, 1.82]:
            s.cylinder("brass", (2.309 * sign, 0.267, z), 0.056, 0.013)
            s.cylinder("ink", (2.309 * sign, 0.276, z), 0.023, 0.006)


def fabrication(s):
    factory(s, 2.93)
    bed(s)
    b = s.box
    for sign in [-1, 1]:
        x = sign * 2.342
        b("graphite", (x, 1.581, -1.905), (0.243, 3.162, 0.236), 0.045)
        b("silver", (x + 0.125 * sign, 1.556, -1.902), (0.016, 3.106, 0.097), 0.007)
        b("brass", (x, 1.635, -1.781), (0.126, 3.011, 0.019), 0.008)
        b("graphite", (x, 3.189, -0.068), (0.231, 0.202, 3.886), 0.034)
        b("silver", (x, 3.293, -0.097), (0.14, 0.023, 3.828), 0.01)
        b("blue", (x - sign * 0.115, 3.18, -0.054), (0.015, 0.05, 3.729), 0.006)
        for z in [-1.908, 1.811]:
            b("brass" if s.v % 2 else "clay", (x, 3.192, z), (0.289, 0.257, 0.171), 0.029)
        s.rod("nickel", (x, 2.341, -1.887), (x, 3.151, -1.083), 0.046)
    s.area((0.4, 2.921, 1.711), (0, 0.287, 0.084), (3.146, 1.092), 28, "d7f8ff")
    s.area((-1.964, 1.553, 0.415), (-2.53, 1.223, -1.88), (0.18, 1.42), 6.2, s.warm)


def design(s):
    factory(s, 2.09, True)
    bed(s)
    # A drafting edge and two caliper jaws along the rear.
    s.box("graphite", (0, 0.378, -1.623), (4.158, 0.222, 0.178), 0.034)
    for i in range(87):
        s.box(
            "nickel" if i % 5 else "blue",
            ((i - 43) * 0.046, 0.477, -1.534),
            (0.009, 0.089 if i % 5 else 0.136, 0.008),
        )
    for x in [-1.95, 1.671]:
        s.box("silver", (x, 0.401, -1.535), (0.11, 0.261, 0.392), 0.021)
        s.box("brass", (x, 0.557, -1.585), (0.125, 0.051, 0.133), 0.017)
    s.area((1, 3, 1), (0, 0.271, 0), (2, 2), 14, "f7dda1")


def robot(s):
    b = s.box
    s.plinth(w=7.91, d=4.21, top="graphite")
    s.rear(2.986)
    for i in range(25):
        x = (i - 12) * 0.279
        b("velvet" if i % 2 else "felt", (x, 1.43, -1.842), (0.26, 2.407, 0.128), 0.043)
        if i % 4 == 0:
            b("lamp" if i % 8 else "blue", (x, 1.433, -1.774), (0.018, 2.268, 0.008))
    for sign in [-1, 1]:
        x = 3.295 * sign
        b("ink", (x, 1.369, -1.302), (0.58, 2.738, 0.721), 0.071)
        for i in range(12):
            y = 0.206 + 0.207 * i
            b("graphite", (x, y, -0.928), (0.459, 0.188, 0.052), 0.022)
            b("blue" if (sign + i) % 3 else "lamp", (x, y, -0.898), (0.293, 0.024, 0.014), 0.005)
        b("silver", (x, 2.751, -1.302), (0.544, 0.032, 0.683), 0.012)
        tray(s, x, 1.368)
        for k in range(2):
            z = -0.422 + k * 0.762
            s.cylinder("ink", (x, 0.157, z), 0.353, 0.314)
            s.cylinder("brass", (x, 0.326, z), 0.362, 0.032)
            s.cylinder("graphite", (x, 0.363, z), 0.318, 0.042)
            s.cylinder("blue" if sign < 0 else "lamp", (x, 0.397, z), 0.178, 0.026)
            s.cylinder("ink", (x, 0.424, z), 0.133, 0.032)
        s.area((x, 2.171, 0.593), (x, 1.015, -0.85), (0.79, 0.72), 7.5, s.cold)
    if s.v < 3:
        b("ink", (0, 0.171, 0.19), (5.189, 0.342, 3.025), 0.133)
        b("rubber", (0, 0.353, 0.19), (4.84, 0.026, 2.364), 0.013)
        for sign in [-1, 1]:
            z = 0.19 + sign * 1.323
            b("nickel", (0, 0.363, z), (5.008, 0.116, 0.231), 0.037)
            b("lit", (0, 0.423, z), (4.861, 0.012, 0.047))
            for i in range(51):
                b("ink", ((i - 25) * 0.093, 0.422, z + 0.066 * sign), (0.026, 0.006, 0.07))
            s.disc("brass", (sign * 2.28, 0.173, 1.711), 0.132, 0.068)
            s.disc("ink", (sign * 2.28, 0.173, 1.751), 0.087, 0.025)
    else:
        s.pad(-1.462, 0.262, 1.074)
        for z in [-0.832, 1.136]:
            s.pad(1.697, z, 0.832, "lamp" if z < 0 else "blue")
    s.area((0, 2.742, 0.312), (0, 0.132, 0.18), (3.61, 1.81), 19, s.cold)


STATIONS = [
    (-2.827, 1.932, 0.748),
    (-1.071, 1.516, -0.879),
    (1.151, 1.769, -0.879),
    (2.836, 1.874, 1.008),
    (-1.42, 1.157, 1.32),
    (1.343, 1.078, 1.42),
]


def hills(s, sky):
    """A faceted alpine lake, wooded terraces, small houses and an observing dome."""
    for k, v in [("slate", "14252e"), ("paper", "d9d7c0"), ("trim", "92a9b0"), ("inset", "0e2026")]:
        s.paint(k, v)
    s.paint("candle", "ffb157", emission=2.35)
    rng = Random(976)
    s.plinth(8.62, 4.69, "graphite")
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
    prev = []
    for row in range(23):
        points = []
        for col in range(47):
            x, z = (col - 23) * 0.183, (row - 11) * 0.207
            edge = col in (0, 46) or row in (0, 22)
            if not edge:
                x += rng.uniform(-0.064, 0.064)
                z += rng.uniform(-0.065, 0.065)
            h = terrain(x, z)
            y = 0.066 if edge else max(0.015, h + rng.uniform(-0.12, 0.12) * max(0.53, h))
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
        s.add(s.mesh("land" + color, points, list(range(len(points)))), color, (0, 0, 0))
    # The forest edge follows the shore.
    for i in range(193):
        x, z = rng.uniform(-3.98, 3.98), rng.uniform(-1.94, 1.99)
        h = terrain(x, z)
        if (all(hypot(x - u, z - v) > 0.272 for u, _, v in STATIONS) and 0.157 < h < 0.88) and not (
            abs(x) < 2.21 and -0.85 < z < 0.83
        ):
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
            s.box("candle", (x + 0.076 * sign, y + 0.14, z + 0.196), (0.062, 0.092, 0.013))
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


def blocks(s):
    b = s.box
    s.plinth(8.47, 4.58, "velvet")
    r = s.rng
    for i in range(8):
        x = i - 3.5
        for j in range(4):
            z = j - 1.5
            b("graphite", (x, 0.051, z), (0.842, 0.102, 0.832), 0.019)
            for k in range(4):
                u = x - 0.195 + 0.39 * (k % 2)
                v = z - 0.192 + 0.39 * (k // 2)
                if any(hypot(u - a, v - d) < 0.465 for a, _, d in STATIONS):
                    continue
                h = 0.166 + r.random() ** 2 * (2.381 if j == 0 else 0.926 if j == 1 else 0.512)
                m = r.choice(["wall", "234450", "293f52", "34464d", "2e555f"])
                b(m, (u, 0.102 + h / 2, v), (0.319, h, 0.32), 0.014)
                b("nickel", (u, 0.104 + h, v), (0.295, 0.028, 0.3), 0.007)
                for row in range(int((h - 0.036) / 0.113)):
                    for side in range(2):
                        if r.random() < 0.47:
                            b(
                                "lamp" if r.random() < 0.58 else "blue",
                                (u - 0.071 + 0.132 * side, 0.177 + row * 0.113, v + 0.161),
                                (0.075, 0.042, 0.009),
                            )
                        if r.random() < 0.382:
                            d = -1 if s.v == 4 else 1
                            b(
                                "frost" if r.random() < 0.23 else "lamp",
                                (u + 0.16 * d, 0.177 + row * 0.113, v - 0.069 + 0.133 * side),
                                (0.01, 0.044, 0.078),
                            )
    for i in range(-3, 4):
        for j in range(-10, 11):
            b("brass", (i, 0.007, j * 0.212), (0.013, 0.014, 0.126))
    for j in range(-1, 2):
        for i in range(-19, 20):
            b("brass", (i * 0.211, 0.007, j), (0.128, 0.014, 0.012))
    s.area((0, 3.36, -3.68), (0, 0.28, 0), (7.52, 1.466), 116, "6282ff")


def mast(s, p, base):
    x, y, z = p
    # Stepped foundations meet the hillside. The beacon sits exactly at p.
    h = y - base
    s.cylinder("graphite", (x, base / 2, z), 0.168, base)
    s.cylinder("nickel", (x, base + 0.012, z), 0.177, 0.024)
    for i in range(3):
        angle = tau * i / 3

        def point(j, theta):
            r = 0.152 - 0.119 * j
            return (x + r * cos(theta), base + j * h * 0.903, z + r * sin(theta))

        s.rod("nickel", point(0, angle), point(1, angle), 0.017)
        for j in range(5):
            a = angle + tau / 3 * (j % 2)
            b = angle + tau / 3 * (1 - j % 2)
            s.rod("brass", point(j * 0.2, a), point((j + 1) * 0.2, b), 0.009)
    s.cylinder("brass", (x, y - 0.106, z), 0.028, 0.212)
    s.cylinder("ivory", (x, y - 0.193, z), 0.097, 0.033)
    s.ball("lamp", (x, y, z), (0.051, 0.051, 0.051))


def landscape(s):
    urban = s.v in (4, 5, 6)
    if urban:
        blocks(s)
    else:
        hills(s, s.v == 2)
    if s.v in (0, 1, 4, 5):
        for i, p in enumerate(STATIONS):
            base = (
                [0.871, 0.402, 0.719, 0.698, 0.471, 0.322][i]
                if not urban
                else [0.962, 0.668, 0.672, 0.921, 0.414, 0.396][i]
            )
            mast(s, p, base)
    if s.v in (1, 4, 6):
        for m in s.nodes:
            if m["type"] == "light" and m["shape"] == "rectangle":
                m["energy"] *= 0.71


def circuit(s):
    # An abstract trace coupon. No product markings, pinout or component values.
    b = s.box
    s.plinth(7.975, 4.723, "ink")
    color = ["0b5545", "14375a", "432444", "064a52"][s.v]
    s.paint("mask", color, 0.33, 0.24)
    b("gold", (0, 0.059, 0), (7.644, 0.118, 4.449), 0.059)
    b("mask", (0, 0.141, 0), (7.656, 0.082, 4.46), 0.038)
    for sign in [-1, 1]:
        for sign2 in [-1, 1]:
            x, z = sign * 3.513, sign2 * 1.911
            for y, r, m in [(0.185, 0.179, "gold"), (0.196, 0.119, "graphite"), (0.207, 0.093, "ink")]:
                s.cylinder(m, (x, y, z), r, 0.011)
        for i in range(8):
            z = (i - 3.5) * 0.419
            s.cylinder("gold", (sign * 2.907, 0.204, z), 0.142, 0.043)
            s.cylinder("brass", (sign * 2.907, 0.228, z), 0.096, 0.007)
            s.cylinder("ink", (sign * 2.907, 0.234, z), 0.064, 0.005)
            b("gold", (sign * 3.424, 0.195, z), (0.568, 0.026, 0.206), 0.013)
            b("graphite", (sign * 3.42, 0.216, z), (0.224, 0.024, 0.188), 0.009)
            b("gold", (sign * 1.083, 0.22, (i - 3.5) * 0.245), (0.395, 0.076, 0.121), 0.025)
        for j in range(14):
            x = (j - 6.5) * 0.437
            z = sign * 1.912
            for dx in (-0.122, 0.122):
                b("gold", (x + dx, 0.218, z), (0.117, 0.071, 0.17), 0.022)
            b("graphite" if (j + s.v) % 4 else "clay", (x, 0.252, z), (0.214, 0.136, 0.167), 0.017)
        for i in range(8):
            b("gold", ((i - 3.5) * 0.245, 0.22, sign * 1.084), (0.131, 0.076, 0.39), 0.029)
        for j in range(9):
            x = (j - 4) * 0.31
            s.cylinder("gold", (x, 0.191, sign * 1.545), 0.048, 0.02)
            s.cylinder("rubber", (x, 0.202, sign * 1.545), 0.029, 0.003)
    b("rubber", (0, 0.296, 0), (2.044, 0.227, 2.023), 0.058)
    b("graphite", (0, 0.414, 0), (1.927, 0.042, 1.918), 0.021)
    b("brass", (0, 0.439, 0), (1.734, 0.018, 1.732), 0.009)
    b("ink", (0, 0.459, 0), (1.661, 0.022, 1.662), 0.011)
    s.area((-3.471, 1.786, 0.388), (-2.321, 0, 0.012), (0.36, 3.91), 12, s.cold)
    s.area((3.423, 1.896, 0.766), (2.612, 0, 0.412), (0.35, 3.9), 19, s.warm)


def control(s):
    b = s.box
    s.plinth(7.734, 4.553, "oak")
    b("graphite", (0, 0.172, 0), (7.46, 0.344, 4.32), 0.132)
    b("velvet", (0, 0.347, 0), (7.3, 0.035, 4.147), 0.016)
    x = -0.65
    for y, r, h, m in [
        (0.4, 1.957, 0.079, "ink"),
        (0.46, 1.925, 0.041, "brass"),
        (0.498, 1.888, 0.041, "graphite"),
        (0.541, 1.474, 0.048, "ink"),
        (0.613, 1.31, 0.108, "silver"),
        (0.821, 1.283, 0.308, "graphite"),
        (0.994, 1.301, 0.038, "nickel"),
        (1.028, 1.252, 0.036, "ink"),
        (1.055, 1.186, 0.023, "graphite"),
    ]:
        s.cylinder(m, (x, y, 0), r, h)
    for i in range(120):
        a = tau * i / 120
        s.cylinder(
            "nickel" if i % 10 == 0 else "graphite",
            (x + 1.29 * sin(a), 0.814, 1.29 * cos(a)),
            0.027,
            0.281,
        )
        b(
            "lamp" if i % 10 == 0 else "nickel",
            (x + 1.694 * sin(a), 0.524, 1.694 * cos(a)),
            (0.022, 0.012, 0.19 if i % 5 == 0 else 0.087),
            0,
            (0, a, 0),
        )
    for i in range(6):
        x2, z = -3.054, -1.581 + i * 0.633
        s.cylinder("ink", (x2, 0.414, z), 0.232, 0.106)
        s.cylinder("silver", (x2, 0.487, z), 0.211, 0.052)
        s.cylinder("clay" if i == 2 else "edge", (x2, 0.563, z), 0.174, 0.117)
    s.panel(2.278, 1.104, -1.372, 2.044, 1.151)
    b("ink", (2.278, 0.405, -1.372), (1.847, 0.108, 0.216), 0.021)
    for j in range(4):
        x = 1.424 + j * 0.555
        b("graphite", (x, 0.393, 0.345), (0.473, 0.062, 2.79), 0.026)
        b("ink", (x, 0.442, 0.372), (0.074, 0.039, 1.927), 0.012)
        for k in range(14):
            b("lamp" if k > 10 else "blue", (x - 0.147, 0.428, -0.469 + 0.139 * k), (0.068, 0.008, 0.035))
        b(
            "ivory" if j % 3 else "clay",
            (x, 0.531, 0.186 + 0.529 * sin(j * 3.863)),
            (0.398, 0.164, 0.295),
            0.04,
        )


def instrument(s):
    # The front glass is a calibrated drawing surface, shared by different probes.
    s.plinth(top="felt")
    s.rear()
    b = s.box
    for x in [-3.143, 3.143]:
        s.slats(x, 0.945)
    for x in (-2.21, 2.21):
        b("brass", (x, 0.106, -1.249), (0.388, 0.212, 0.572), 0.041)
    b("graphite", (0, 1.418, -1.267), (5.664, 2.44, 0.924), 0.119)
    s.panel(0.283, 1.446, -0.801, 4.167, 1.827)
    for j in range(3):
        y = 0.67 + j * 0.756
        for mat, r, z in [("ink", 0.319, -0.773), ("nickel", 0.286, -0.702), ("velvet", 0.231, -0.603)]:
            s.disc(mat, (-2.312, y, z), r, 0.158)
        for i in range(17):
            angle = (i - 8) * 0.291
            s.disc(
                "lamp" if i % 4 == 0 else "brass",
                (-2.312 + 0.301 * sin(angle), y + 0.301 * cos(angle), -0.663),
                0.016,
                0.016,
            )
    for side in [-1, 1]:
        x = 3.108 * side
        b("ink", (x, 0.211, 0.759), (0.826, 0.422, 1.954), 0.068)
        for z in [0.088, 0.748, 1.416]:
            for h, r, m in [
                (0.46, 0.274, "brass"),
                (0.552, 0.241, "graphite"),
                (0.63, 0.192, "pool" if side < 0 else "clay"),
            ]:
                s.cylinder(m, (x, h, z), r, 0.094)
    if s.v in (1, 2):
        s.pad(-0.212, 0.748, 1.239, "blue")
    else:
        b("graphite", (0, 0.084, 0.845), (4.793, 0.168, 1.752), 0.064)
        for i in range(24):
            x = (i - 11.5) * 0.186
            b("ink", (x, 0.195, 0.824), (0.128, 0.061, 1.293), 0.017)
            for j in range(2):
                b(
                    "lit" if i % 3 else "amber",
                    (x, 0.235, 0.213 + j * 1.193),
                    (0.087, 0.017, 0.054),
                    0.007,
                )
    s.area((0.553, 1.887, 2.031), (-0.452, 0.22, 0.824), (2.41, 1.23), 11, s.cold)


def power(s):
    b = s.box
    s.plinth(7.921, 4.56, "felt")
    for j in range(23):
        b("244843" if j % 2 else "23433e", ((j - 11) * 0.33, 0.027, 0), (0.328, 0.054, 4.288))
    # Model block with a small lit house and three charge columns.
    x, z = 2.466, -0.484
    b("ivory", (x, 0.673, z), (1.823, 1.239, 1.875), 0.031)
    gable = [(u, v, w) for w in [-0.936, 0.936] for u, v in [(-0.911, 1.27), (0.911, 1.27), (0, 1.77)]]
    s.add(
        s.mesh("gable", gable, [0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 0, 3, 5, 0, 5, 2]),
        "ivory",
        (x, 0, z),
    )
    s.disc("graphite", (x, 1.441, z + 0.946), 0.133, 0.031)
    s.disc("lamp", (x, 1.441, z + 0.964), 0.093, 0.016)
    for side in [-1, 1]:
        b("lacquer", (x + side * 0.513, 1.523, z), (1.234, 0.108, 2.228), 0.025, (0, 0, -0.519 * side))
        for j in range(3):
            b("ink", (x + side * 0.913, 0.788, z + 0.522 * (j - 1)), (0.021, 0.453, 0.383))
            b("lamp", (x + side * 0.93, 0.788, z + 0.522 * (j - 1)), (0.018, 0.378, 0.309))
    for j in range(3):
        b("ink", (x + (j - 1) * 0.548, 0.741, z + 0.937), (0.425, 0.491, 0.048), 0.023)
        b("lamp", (x + (j - 1) * 0.548, 0.741, z + 0.968), (0.349, 0.418, 0.013))
    b("clay", (x + 0.545, 1.678, z - 0.572), (0.262, 0.793, 0.302), 0.026)
    b("graphite", (x + 0.545, 2.079, z - 0.572), (0.321, 0.086, 0.357), 0.027)
    for j in range(3):
        x2 = 1.818 + j * 0.644
        s.cylinder("graphite", (x2, 0.122, 1.269), 0.298, 0.139)
        s.cylinder("brass", (x2, 0.226, 1.269), 0.282, 0.072)
        s.cylinder("ink", (x2, 0.669, 1.269), 0.246, 0.827)
        s.cylinder("nickel", (x2, 1.1, 1.269), 0.267, 0.078)
        s.cylinder("brass", (x2, 1.18, 1.269), 0.126, 0.092)
    if s.v == 0:
        for i in range(3):
            x2 = -3.245 + 0.827 * i
            for j in range(3):
                z2 = -1.053 + j * 0.834
                y = 0.423 + (1 - j) * 0.176
                s.cylinder("nickel", (x2, (y + 0.054) * 0.5, z2), 0.042, y - 0.054)
                b("silver", (x2, y, z2), (0.818, 0.059, 0.847), 0.016, (0.208, 0, 0))
                for k in range(3):
                    for l in range(3):
                        b(
                            "19355e",
                            (x2 + (k - 1) * 0.253, y + 0.035 - 0.053 * (l - 1), z2 + 0.254 * (l - 1)),
                            (0.247, 0.018, 0.248),
                            0.006,
                            (0.208, 0, 0),
                        )
    else:
        for j in range(3):
            x2 = -3.16 + 0.76 * j
            b("graphite", (x2, 0.87, -0.24), (0.696, 1.642, 1.512), 0.058)
            b("nickel", (x2, 1.731, -0.24), (0.65, 0.084, 1.463), 0.04)
            b("brass", (x2, 1.833, -0.357), (0.321, 0.123, 0.395), 0.041)
            for k in range(9):
                b("ink", (x2, 0.284 + 0.151 * k, 0.537), (0.502, 0.109, 0.058), 0.017)
    s.pad(0, 0.049, 1.079)
    s.area((-2, 3, 0.488), (-2, 0.34, 0.079), (2, 0.319), 21, "ffdbad")


def gallery(s):
    s.plinth()
    s.rear(3.087)
    if s.v == 0:
        s.window(3.087)
    for x in [-2.93, 2.93]:
        s.slats(x, 1.392, 2.594)
    for i in range(16):
        s.box(
            "felt" if i % 3 else "wall", ((i - 7.5) * 0.263, 1.453, -1.817), (0.244, 2.478, 0.155), 0.041
        )
    s.area((0, 2.476, 2.187), (0, 0, 1.02), (4.79, 0.917), 27, "ffd3a1")


def keyboard(s):
    b = s.box
    b("graphite", (0, 0.096, 1.073), (4.566, 0.192, 1.452), 0.058)
    for i in range(15):
        for j in range(4):
            x = (i - 7) * 0.282
            z = 0.584 + j * 0.307
            b("ink", (x, 0.217, z), (0.269, 0.061, 0.291), 0.019)
            color = "ivory" if j < 3 else "graphite"
            if i % 5 == 0:
                color = "clay" if i == 0 else "lacquer"
            b(color, (x, 0.272, z), (0.246, 0.128, 0.261), 0.027)
            b("brass" if i % 3 else "blue", (x, 0.341, z - 0.071), (0.077, 0.01, 0.024))


def display(s):
    gallery(s)
    b = s.box
    ink = s.v in (3, 4)
    arcade = s.v < 3
    if ink:
        for x in [-2.84, 2.84]:
            for j in range(3):
                s.shelf(x, 0.213 + 0.76 * j, 1.58)
    for side in [-1, 1]:
        x = 3.047 * side
        if arcade:
            s.speaker(x, -0.279, 0.865)
            b("ink", (x, 1.807, -0.957), (0.209, 2.527, 0.216), 0.041)
            b("lamp" if side > 0 else "blue", (x, 1.88, -0.839), (0.058, 2.19, 0.026), 0.01)
        else:
            for i in range(8):
                h = 0.73 + s.rng.random() * 0.946
                b(
                    ["clay", "ivory", "lacquer", "edge", "375165"][i % 5],
                    (x + (i - 3.5) * 0.129, h / 2, -0.682),
                    (0.124, h, 0.487),
                    0.018,
                )
        b("graphite", (side * 1.774, 0.204, -0.355), (0.34, 0.408, 0.643), 0.066)
    s.panel(0, 1.582, -0.324, 4.943, 2.245)
    if arcade:
        b("graphite", (0, 0.104, 1.058), (6.894, 0.208, 1.399), 0.072)
        b("velvet", (0, 0.211, 1.059), (6.782, 0.027, 1.294), 0.013)
        x, z = -2.591, 1.131
        s.cylinder("rubber", (x, 0.256, z), 0.397, 0.069)
        s.cylinder("nickel", (x, 0.329, z), 0.289, 0.084)
        s.cylinder("ink", (x, 0.487, z), 0.066, 0.243)
        s.ball("clay", (x, 0.759, z), (0.211, 0.211, 0.211))
        for i in range(10):
            x = (i - 4.5) * 0.324
            for j in range(3):
                b("graphite", (x, 0.294, 0.711 + j * 0.344), (0.302, 0.15, 0.293), 0.043)
        for i in range(3):
            x, z = 2.014 + 0.489 * i, 0.817 + (i % 2) * 0.411
            s.cylinder("ink", (x, 0.262, z), 0.239, 0.082)
            s.cylinder("pool" if i == 0 else "clay", (x, 0.36, z), 0.207, 0.139)
    elif ink:
        # Paper face. An ink refresh and a small etched landscape are drawn live.
        b("e2dcc8", (0, 1.582, -0.174), (4.906, 2.217, 0.011), 0.005)
        for i in range(4):
            b(
                "ivory",
                (0, 0.031 + i * 0.066, 1.046),
                (3.999, 0.062, 1.366),
                0.018,
                (0, 0.069 * sin(i), 0),
            )
            b(
                "lacquer",
                (0, 0.064 + i * 0.066, 1.046),
                (4.022, 0.007, 1.373),
                0.003,
                (0, 0.069 * sin(i), 0),
            )
        for j in range(3):
            s.cylinder("brass" if j == 0 else "edge", (2.41 + 0.23 * j, 0.09, 1.089), 0.09, 1.55, FACING)
        for j in range(2):
            s.cylinder("brass", (-2.813, 0.164, 0.68 + 0.782 * j), 0.342, 0.328)
            s.cylinder("ink", (-2.813, 0.361, 0.68 + 0.782 * j), 0.279, 0.066)
    else:
        b("graphite", (0, 0.156, 1.071), (5.113, 0.312, 1.292), 0.049)
        for j in range(12):
            x = (j - 5.5) * 0.388
            s.cylinder("brass", (x, 0.366, 1.08), 0.169, 0.107)
            s.cylinder("clay" if j % 3 == 0 else "ivory", (x, 0.453, 1.08), 0.139, 0.084)


def vision(s):
    gallery(s)
    b = s.box
    s.pad(-1.804, 0.114, 1.457)
    s.area((-1.804, 2.396, 0.117), (-1.804, 0, 0.143), (1.718, 1.372), 9, s.cold)
    s.panel(1.811, 1.658, -0.636, 2.956, 1.886)
    b("silver", (1.811, 0.394, -0.686), (0.258, 0.788, 0.127), 0.026)
    b("graphite", (1.811, 0.062, -0.661), (1.748, 0.124, 0.679), 0.041)
    # A camera obscura at the edge of the optical table.
    x, y, z = 0.092, 0.654, 1.226
    b("graphite", (x, 0.116, z), (0.869, 0.232, 0.766), 0.053)
    s.cylinder("brass", (x, 0.391, z), 0.161, 0.318)
    b("ink", (x, y, z), (0.841, 0.712, 0.742), 0.102)
    for i, (m, r) in enumerate(
        [("silver", 0.309), ("graphite", 0.324), ("nickel", 0.295), ("ink", 0.259), ("blue", 0.187)]
    ):
        s.cylinder(m, (x - 0.411 - 0.072 * i, y, z), r, 0.089, SIDE)
    s.disc("lamp", (0.171, 0.773, z + 0.366), 0.038, 0.026)
    for j in range(8):
        x = 1.049 + j * 0.302
        b("graphite", (x, 0.184, 1.16), (0.287, 0.368, 0.581), 0.041)
        b("lit" if j % 3 else "amber", (x, 0.372, 1.09), (0.112, 0.008, 0.051), 0.004)


def light(s):
    s.plinth(top="ink")
    for i in range(23):
        for j in range(9):
            x, z = (i - 11) * 0.289, (j - 4) * 0.337
            s.cylinder("graphite", (x, 0.044, z), 0.133, 0.088)
            s.cylinder("nickel", (x, 0.084, z), 0.116, 0.033)
            s.cylinder("ink", (x, 0.107, z), 0.103, 0.022)
    for sign in [-1, 1]:
        x = 3.552 * sign
        s.box("brass", (x, 0.12, 0.018), (0.186, 0.24, 3.802), 0.042)
        for j in range(13):
            s.box("lamp" if j % 4 else "blue", (x, 0.243, (j - 6) * 0.28), (0.072, 0.012, 0.173), 0.006)
    for j in range(41):
        s.box("graphite", ((j - 20) * 0.15, 0.082, 1.774), (0.129, 0.164, 0.216), 0.023)
        s.box("blue" if j % 3 else "lamp", ((j - 20) * 0.15, 0.164, 1.774), (0.039, 0.008, 0.101))
    s.area((0, 3, -1.4), (0, 0.117, 0.177), (5.468, 0.899), 21, s.cold)


def terminal(s):
    gallery(s)
    b = s.box
    keyboard(s)
    b("graphite", (0, 1.446, -0.421), (5.838, 2.768, 0.47), 0.111)
    b("brass", (0, 1.466, -0.181), (5.681, 2.611, 0.031), 0.015)
    b("ink", (0, 1.466, -0.155), (5.572, 2.532, 0.043), 0.021)
    for i in range(18):
        x = (i - 8.5) * 0.293
        for j in range(8):
            y = 2.396 - j * 0.237
            s.disc("graphite", (x, y, -0.115), 0.103, 0.044)
            s.disc("velvet", (x, y, -0.084), 0.086, 0.022)
        b("nickel", (x, 0.529, -0.119), (0.218, 0.016, 0.024))
    for side in [-1, 1]:
        x = 3.251 * side
        b("graphite", (x, 0.894, -0.643), (0.488, 1.788, 0.753), 0.043)
        for i in range(7):
            b("blue" if i % 2 else "lamp", (x, 0.245 + i * 0.212, -0.258), (0.337, 0.032, 0.04), 0.013)
        for j in range(2):
            s.cylinder("graphite", (side * 2.981, 0.179, 0.619 + 0.852 * j), 0.375, 0.358)
            s.cylinder("brass", (side * 2.981, 0.371, 0.619 + 0.852 * j), 0.341, 0.049)
            s.cylinder(
                "clay" if j == 0 else "pool", (side * 2.981, 0.458, 0.619 + 0.852 * j), 0.275, 0.128
            )
        b("ink", (side * 2.432, 0.047, -0.431), (0.528, 0.094, 0.693), 0.016)


def build(spec):
    name, variant = spec["stage"], spec["variant"]
    if name == "room":
        from .room import room

        s = room()
        s.nodes = [item for item in s.nodes if item["type"] != "camera"]
        if variant:
            wall, wood, _, cold, _ = PALETTES[variant]
            s.paint("oak", wood, 0.45)
            s.paint("wall", wall)
            s.paint("window", cold, emission=0.64)
            s.paint("wool", ["", "29394e", "173d40", "4a3130"][variant], 0.88)
            s.paint("db8551", ["", "478c94", "d17c3e", "6b8374"][variant])
            s.paint("ce7747", ["", "327785", "b65730", "5d7663"][variant])
            s.paint("bb6c3d", ["", "184559", "a84320", "475955"][variant])
            for color in ["354b4b", "3b5253"]:
                s.paint(color, wall)
    else:
        s = Set(variant)
        {
            "speech": speech,
            "record": record,
            "network": network,
            "companion": companion,
            "captions": captions,
            "robot": robot,
            "design": design,
            "fabrication": fabrication,
            "landscape": landscape,
            "circuit": circuit,
            "control": control,
            "instrument": instrument,
            "power": power,
            "display": display,
            "vision": vision,
            "light": light,
            "bytes": terminal,
        }[name](s)
    a, e, w, h = spec["camera"]
    s.camera(a, e, w, (0, h, 0))
    return s
