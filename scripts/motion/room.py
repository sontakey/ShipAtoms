"""A twilight apartment in cutaway. The radio path crosses the walking lane
between two abstract signal markers. The shot shows the idea of sensing, not test data.
"""

from math import cos, pi, sin
from random import Random

from .studio import Scene

CAMERA = (29, 26, 11.42, (0, 1.07, 0))
RADIOS = ((-2.74, 0.868, 0.85), (2.74, 0.868, 0.85))
TILT = (pi / 2, 0, 0)


def shell(s):
    b = s.box
    # Display plinth, thin edge trim and parquet floor.
    b("182426", (0, -0.18, 0), (6.93, 0.30, 4.74), 0.085)
    b("metal", (0, -0.096, 0), (6.94, 0.023, 4.75), 0.009)
    b("172627", (0, -0.043, 0), (6.90, 0.061, 4.71), 0.014)
    rng = Random(7)
    floor = ["78604a", "826851", "866b52", "765c47", "795f48", "765e4b"]
    for i in range(20):
        start = -3.36
        while start < 3.35:
            end = min(3.36, start + rng.uniform(1.33, 2.47))
            b(
                rng.choice(floor),
                ((start + end) * 0.5, -0.013, -2.185 + i * 0.23),
                (end - start - 0.003, 0.026, 0.228),
                0.002,
            )
            start = end
    # Chamfered wall edges. A wooden ribbon and window spill divide the space.
    b("354b4b", (0, 1.27, -2.24), (6.89, 2.54, 0.145), 0.028)
    b("3b5253", (-3.36, 1.27, 0.03), (0.145, 2.54, 4.57), 0.028)
    b("92a095", (0, 2.543, -2.24), (6.88, 0.018, 0.139), 0.008)
    b("92a095", (-3.36, 2.543, 0.062), (0.14, 0.018, 4.49), 0.008)
    b("243739", (0, 0.071, -2.14), (6.7, 0.142, 0.069), 0.012)
    b("243739", (-3.27, 0.071, 0), (0.07, 0.142, 4.34), 0.012)
    for i in range(22):
        b("886349", (1.54 + 0.086 * i, 1.265, -2.131), (0.051, 2.50, 0.07), 0.006)
    b("oak", (2.44, 2.45, -2.065), (1.94, 0.087, 0.128), 0.008)
    b("warm", (2.44, 2.398, -2.056), (1.91, 0.012, 0.063), 0.002)
    s.area((2.48, 2.32, -1.973), (2.53, 0.54, -2.10), (1.74, 0.14), 6, "ffb665")
    b("162426", (-3.226, 1.51, -0.24), (0.13, 1.66, 2.89), 0.021)
    b("window", (-3.149, 1.51, -0.24), (0.035, 1.52, 2.75), 0.01)
    for dz in (-0.46, 0.46):
        b("253333", (-3.115, 1.51, -0.24 + dz), (0.064, 1.54, 0.04), 0.011)
    for j in range(6):
        b("3b4b48", (-3.093, 2.23 - j * 0.088, -0.24), (0.116, 0.024, 2.75), 0.009, (-0.02, 0, -0.19))
    b("oak", (-3.173, 0.716, -0.24), (0.202, 0.081, 3.03), 0.018)
    s.area((-3.01, 1.39, -0.28), (1.2, 0.31, 0.43), (2.45, 1.17), 22, "65c0f4")
    # Framed screen-print. All ink stays in the face plane.
    b("oak", (-0.62, 1.69, -2.121), (1.93, 1.16, 0.092), 0.019)
    b("d8cdb6", (-0.62, 1.69, -2.07), (1.85, 1.08, 0.012), 0.004)
    s.cylinder("db6839", (-0.97, 1.83, -2.059), 0.265, 0.008, TILT)
    for i in range(5):
        b("254544", (-0.27 + i * 0.105, 1.675, -2.056), (0.054, 0.816, 0.012), 0.006)
    b("1c3940", (-0.88, 1.433, -2.051), (0.97, 0.187, 0.014), 0.005)
    b("d3b78c", (-0.88, 1.292, -2.05), (0.97, 0.075, 0.013), 0.003)
    # A woven path takes the weight of the figure, above the wood floor.
    b("1d353a", (0, 0.009, 0.47), (4.60, 0.018, 2.99), 0.009)
    s.paint("wool", "21373c", 0.94)
    b("wool", (0, 0.019, 0.47), (4.50, 0.002, 2.85), 0.001)
    for z in (-0.87, 1.81):
        b("597170", (0, 0.0205, z), (4.30, 0.001, 0.012))
    for x in (-2.15, 2.15):
        b("597170", (x, 0.0205, 0.47), (0.014, 0.001, 2.69))
    for j in range(55):
        for k in [-1, 1]:
            b("586c62", (k * 2.332, 0.01, -0.92 + j * 0.051), (0.064, 0.009, 0.016), 0.003)


def lounge(s):
    b = s.box
    for x in [-1.93, 0.73]:
        for z in [-1.835, -1.19]:
            s.cylinder("oak", (x, 0.085, z), 0.056, 0.17)
    b("925337", (-0.60, 0.269, -1.53), (3.06, 0.218, 1.0), 0.083)
    b("a9613a", (-0.60, 0.565, -1.941), (3.06, 0.69, 0.25), 0.101)
    for x in [-2.006, 0.806]:
        b("bb6c3d", (x, 0.472, -1.53), (0.251, 0.65, 1.017), 0.107)
    for x in [-1.244, 0.044]:
        b("db8551", (x, 0.46, -1.41), (1.266, 0.222, 0.809), 0.084)
        b("ce7747", (x, 0.742, -1.796), (1.268, 0.558, 0.295), 0.13, (-0.13, 0, 0))
    for x, z, angle, color in [
        (-1.61, -1.49, -0.14, "214341"),
        (-1.26, -1.233, 0.26, "d9ac75"),
        (0.42, -1.38, -0.28, "ede3c7"),
    ]:
        # Support distance of a rounded box with the cushion's XYZ rotation.
        tilt = abs(cos(angle) * cos(-0.23) + sin(angle) * sin(0.087) * sin(-0.23))
        depth = abs(-cos(angle) * sin(-0.23) + sin(angle) * sin(0.087) * cos(-0.23))
        y = 0.571 + 0.089 + 0.1455 * abs(sin(angle) * cos(0.087)) + 0.142 * tilt + 0.0035 * depth
        b(color, (x, y, z), (0.469, 0.462, 0.185), 0.089, (-0.23, 0.087, angle))
    # Reading lamp, with a turned metal base, glowing diffuser and pull.
    x, z = -2.594, -1.36
    s.cylinder("metal", (x, 0.035, z), 0.222, 0.07)
    s.cylinder("metal", (x, 0.788, z), 0.024, 1.436)
    s.lathe(
        "shade",
        (x, 1.39, z),
        [
            (0.327, 0),
            (0.34, 0.004),
            (0.338, 0.019),
            (0.221, 0.399),
            (0.20, 0.403),
            (0.203, 0.384),
            (0.317, 0),
            (0.327, 0),
        ],
    )
    s.cylinder("warm", (x, 1.401, z), 0.319, 0.016)
    s.ball("metal", (x, 1.801, z), (0.038, 0.042, 0.038))
    s.area((x, 1.362, z), (x, 0.1, z), (0.44, 0.44), 5.4, "ffad53")
    s.nodes.append(
        {
            "type": "light",
            "shape": "point",
            "translation": [x, 1.88, z],
            "radius": 0.095,
            "energy": 5.3,
            "color": [1, 0.53, 0.184],
        }
    )
    # Compact record shelf.
    b("oak", (2.34, 0.375, -1.643), (1.73, 0.75, 0.702), 0.047)
    b("2c2724", (2.34, 0.372, -1.283), (1.607, 0.58, 0.024), 0.007)
    b("9c7956", (1.966, 0.373, -1.248), (0.836, 0.573, 0.057), 0.012)
    b("metal", (2.27, 0.563, -1.19), (0.124, 0.021, 0.058), 0.006)
    for i, h in enumerate([0.405, 0.43, 0.41, 0.49, 0.511, 0.48, 0.40, 0.495]):
        b(
            ["849985", "394547", "cda566", "bf633a"][i % 4],
            (2.474 + i * 0.082, 0.096 + h / 2, -1.265),
            (0.071, h, 0.226),
            0.005,
        )
    for i, col in enumerate(["243735", "cbba91", "b97d4d"]):
        b(col, (1.973, 0.788 + 0.076 * i, -1.581), (0.54, 0.076, 0.421), 0.01, (0, 0.1 * i, 0))
    s.lathe(
        "c5dace",
        (2.73, 0.75, -1.609),
        [
            (0, 0),
            (0.157, 0),
            (0.187, 0.104),
            (0.19, 0.206),
            (0.133, 0.323),
            (0.096, 0.398),
            (0.097, 0.5),
            (0.081, 0.5),
            (0.078, 0.425),
            (0, 0.371),
        ],
    )
    s.cylinder("273536", (2.73, 1.222, -1.609), 0.074, 0.001)


def radios(s):
    for i, (x, y, z) in enumerate(RADIOS):
        s.lathe(
            "desk",
            (x, 0, z),
            [(0, 0), (0.335, 0), (0.36, 0.03), (0.36, 0.66), (0.337, 0.698), (0, 0.698)],
        )
        s.cylinder("metal", (x, 0.709, z), 0.343, 0.022)
        s.cylinder("desk", (x, 0.734, z), 0.359, 0.028)
        # Abstract signal markers. The film does not depict any hardware model.
        color = "blue" if i == 0 else "green"
        s.cylinder(color, (x, 0.751, z), 0.17, 0.006)
        s.ball(color, (x, y, z), (0.044, 0.044, 0.044))
        s.area(
            (x, 0.95, z + 0.192),
            (x, 0.1, z + 0.82),
            (0.32, 0.08),
            0.83,
            "6ef5ed" if i == 0 else "9ffd73",
        )


def room():
    s = Scene()
    for name, col, rough, met in [
        ("ink", "131923", 0.52, 0),
        ("metal", "aeb6ae", 0.26, 0.86),
        ("paper", "e3dbc2", 0.43, 0),
        ("oak", "745239", 0.5, 0),
        ("desk", "29393d", 0.32, 0.28),
    ]:
        s.paint(name, col, rough, met)
    for name, col, strength in [
        ("blue", "73e9ff", 3),
        ("green", "87ff75", 2),
        ("window", "478499", 1.25),
        ("shade", "ffbf73", 1.2),
        ("warm", "ffc879", 3),
    ]:
        s.paint(name, col, emission=strength)
    shell(s)
    lounge(s)
    radios(s)
    s.camera(*CAMERA)
    foliage(s)
    s.nodes.append({"type": "light", "shape": "environment", "color": [0.58, 0.79, 1.0], "energy": 0.117})
    s.area((4, 6.6, 5), (0, 0.2, 0), (4.2, 4.1), 122, "b6d7ee")
    s.area((-2, 4.4, 0.45), (-0.65, 0.54, -1.55), (2.72, 1.4), 36, "ffc692")
    s.area((2.15, 4.03, -3.63), (0.4, 0.23, 0.84), (3.25, 2.2), 53, "639fa7")
    return s


def foliage(s):
    """A fan of individually shaped, curved leaves, rooted in the vase mouth."""
    rng = Random(191)
    for i in range(14):
        a = i * 2.4
        length = rng.uniform(0.35, 0.66)
        spread = rng.uniform(0.17, 0.41)
        points, faces = [], []
        for k in range(13):
            u = k / 12
            r = spread * u**1.54
            width = 0.002 + 0.055 * sin(pi * u) ** 0.76
            for j in (-1, 0, 1):
                points.append(
                    [
                        r * cos(a) - width * j * sin(a),
                        length * u - 0.19 * u**4 - width * 0.32 * abs(j),
                        r * sin(a) + width * j * cos(a),
                    ]
                )
            if k:
                o = 3 * k
                for x in [o - 3, o - 2]:
                    faces.extend([x, x + 1, x + 3, x + 1, x + 4, x + 3])
        name = s.mesh("leaf" + str(i), points, faces)
        s.add(name, ["256556", "4f9774", "528568", "457859"][i % 4], (2.73, 1.222, -1.609))
