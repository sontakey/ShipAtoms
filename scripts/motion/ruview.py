"""ShipAtoms' original RuView film. All motion and radio graphics are illustrative.

The subject is a procedural 3D point cloud with planted feet, solved knees
and offset arm swing. Project it and the RF field through the room camera.
"""

from functools import lru_cache
from math import cos, pi, sin, sqrt, tau

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

from .room import CAMERA, RADIOS
from .studio import font_path, view

DURATION = 8
GROUND = 0.020
LEAD = 3.57  # The poster is the first frame of the seamless loop.
GREEN = (132, 255, 176)
CYAN = (73, 221, 254)
WHITE = (240, 249, 243)


def smooth(a, b, x):
    v = np.clip((x - a) / (b - a), 0, 1)
    return v * v * (3 - 2 * v)


def activity(t):
    t = t % DURATION
    return smooth(0.82, 1.62, t) * (1 - smooth(6.38, 7.18, t))


def gait(t):
    """Seven alternating steps in a 3.24 m lane, with double support at rest."""
    step = 0.54
    beat = np.clip((t - 1.62) / 4.76, 0, 1) * 7
    x0 = -3 * step
    feet = []
    for i in range(2):
        x, h = x0, 0.0
        for j in range(i, 7, 2):
            u = smooth(j + 0.05, j + 0.95, beat)
            x = (1 - u) * x + u * (x0 + min(6, j + 1) * step)
            h += 0.114 * sin(pi * u)
        feet.append(np.array([x, GROUND + 0.072 + h, 0.76 + 0.106 * (-1) ** i]))
    # Parabolic half-steps keep the pelvis moving continuously over each support.
    along = beat**2 / 2 if beat < 1 else 6 - (7 - beat) ** 2 / 2 if beat > 6 else beat - 0.5
    stride = min(1.0, beat, 7 - beat)
    center = np.array(
        [
            x0 + step * along,
            GROUND + 0.97 - 0.045 * stride * (0.5 + 0.5 * cos(tau * beat)),
            0.76 - 0.026 * sin(pi * beat),
        ]
    )
    # Bound the pelvis by both leg reaches, including entry and exit from the walk.
    for side, foot in enumerate(feet):
        sign = (-1) ** side
        dx = center[0] - 0.023 * stride * sign * cos(pi * beat) - foot[0]
        dz = center[2] + 0.103 * sign - foot[2]
        center[1] = min(center[1], foot[1] + sqrt(0.906**2 - dx**2 - dz**2))
    neck = center + [0.047, 0.541, 0]
    skull = neck + [0.028, 0.164, 0]
    torso = [center, center + [0.018, 0.153, 0], center + [0.036, 0.388, 0], neck]
    bones = [
        (a, b, ra, rb)
        for a, b, ra, rb in zip(
            torso, torso[1:], [0.132, 0.125, 0.169], [0.125, 0.169, 0.077], strict=False
        )
    ]
    skeleton = [(center, neck), (neck, skull)]
    joints = [center, neck]
    for side, foot in enumerate(feet):
        sign = (-1) ** side
        swing = stride * sign * cos(pi * beat)
        hip = center + [-0.023 * swing, 0, 0.103 * sign]
        ray = foot - hip
        length = np.linalg.norm(ray)
        perp = np.array([-ray[1], ray[0], 0])
        assert length <= 0.908 and foot[1] >= GROUND + 0.072 - 1e-8
        knee = (hip + foot) * 0.5 + perp / np.linalg.norm(perp) * sqrt(0.454**2 - (length / 2) ** 2)
        shoulder = neck + [0.055 * swing, -0.061, 0.195 * sign]
        # The near arm swings back as the near foot goes forward.
        angle = 0.425 * swing - 0.10
        elbow = shoulder + [0.301 * sin(angle), -0.301 * cos(angle), 0.037 * sign]
        arm = 0.5 + 0.35 * swing
        wrist = elbow + [0.269 * sin(arm), -0.269 * cos(arm), -0.014 * sign]
        hand = wrist + [0.087 * sin(arm), -0.087 * cos(arm), 0]
        toe = foot + [0.17, -0.034, 0]
        for a, b, ra, rb in [
            (hip, knee, 0.094, 0.063),
            (knee, foot, 0.065, 0.041),
            (foot + [-0.04, -0.025, 0], toe, 0.050, 0.037),
            (shoulder, elbow, 0.069, 0.048),
            (elbow, wrist, 0.048, 0.031),
            (wrist, hand, 0.033, 0.042),
        ]:
            bones.append((a, b, ra, rb))
            skeleton.append((a, b))
        skeleton.extend([(center, hip), (neck, shoulder)])
        joints.extend([hip, knee, foot, shoulder, elbow, wrist])
    return bones, skeleton, np.array(joints), skull, feet


@lru_cache(maxsize=1)
def samples():
    random = np.random.default_rng(19)
    return random.random((16, 4, 840))


def person(t):
    bones, skeleton, joints, skull, feet = gait(t)
    points = []
    for i, (a, b, ra, rb) in enumerate(bones):
        axis = b - a
        norm = axis / np.linalg.norm(axis)
        u = np.cross(norm, [0.0, 0.0, 1.0])
        u /= np.linalg.norm(u)
        v = np.cross(u, norm)
        frac, theta, r, _ = samples()[i, :, : 840 if i < 3 else 425]
        rad = (ra * (1 - frac) + rb * frac) * (0.95 + 0.14 * r)
        if i in (4, 10):
            rad *= 1 + 0.26 * np.sin(frac * pi)
        pts = (
            a
            + np.outer(frac, axis)
            + np.outer(rad * np.cos(tau * theta), u) * (0.77 if i < 3 else 1)
            + np.outer(rad * np.sin(tau * theta), v) * (1.29 if i < 3 else 1)
        )
        pts[:, 1] = np.maximum(GROUND, pts[:, 1])
        points.append(pts)
    theta, height, _, _ = samples()[-1, :, :560]
    y = 2 * height - 1
    r = np.sqrt(1 - y**2) * (0.91 + 0.09 * y)
    points.append(
        skull
        + np.column_stack((0.117 * r * np.cos(tau * theta), 0.133 * y, 0.109 * r * np.sin(tau * theta)))
    )
    return np.vstack(points), skeleton, joints, feet


def background(plate):
    w, h = plate.size
    y, x = np.ogrid[0:h, 0:w]
    halo = np.exp(-((x / w - 0.46) ** 2 * 6.3 + (y / h - 0.44) ** 2 * 5.5))
    pixels = np.array([8, 14, 18]) + halo[:, :, None] * [16, 30, 34]
    back = Image.fromarray(pixels.astype("uint8"))
    d = ImageDraw.Draw(back, "RGBA")
    gap = w // 40
    for i in range(gap // 2, w, gap):
        for j in range(gap // 2, h, gap):
            d.point((i, j), fill=(157, 205, 214, 70))
    shadow = Image.new("L", plate.size, 0)
    ImageDraw.Draw(shadow).ellipse((0.135 * w, 0.642 * h, 0.871 * w, 1.02 * h), fill=147)
    back.paste((0, 3, 4), mask=shadow.filter(ImageFilter.GaussianBlur(0.036 * w)))
    back.paste(plate, mask=plate.getchannel("A"))
    return back


class Shot:
    def __init__(self, plate):
        self.base = background(plate.convert("RGBA"))
        self.w, self.h = self.base.size
        self.scale = self.w / 1280
        right, up, _ = view(*CAMERA)
        self.projection = np.array([right, up]).T * [self.w / CAMERA[2], -self.w / CAMERA[2]]
        self.origin = np.array([self.w / 2, self.h / 2]) - CAMERA[3] @ self.projection
        self.rand = np.random.default_rng(721).random((4, 9500))
        self.fonts = {
            k: ImageFont.truetype(font_path(k == "tag"), round(v * self.scale))
            for k, v in [("name", 44), ("subtitle", 24), ("small", 20), ("tag", 17)]
        }

    def project(self, points):
        return np.asarray(points) @ self.projection + self.origin

    def frame(self, time):
        t = (time + LEAD) % DURATION
        strength = activity(t)
        pts, bones, joints, feet = person(t)
        center = joints[0]
        base = self.base.copy()
        ink = Image.new("RGB", base.size)
        draw = ImageDraw.Draw(ink, "RGBA")
        s = self.scale

        def line(xyz, color, width=1):
            draw.line(
                self.project(xyz).ravel().tolist(),
                fill=color,
                width=max(1, round(width * s)),
                joint="curve",
            )

        def circle(p, r, color, fill=True):
            x, y = p
            box = (x - r * s, y - r * s, x + r * s, y + r * s)
            if fill:
                draw.ellipse(box, fill=color)
            else:
                draw.ellipse(box, outline=color, width=max(1, round(s)))

        def ring(p, r, color, width=1, vertical=False, arc=(0, tau)):
            a = np.linspace(*arc, 100)
            dx, dz = r * np.cos(a), r * np.sin(a)
            dy = np.zeros_like(a)
            line(np.column_stack((dy, dx, dz) if vertical else (dx, dy, dz)) + p, color, width)

        # The two endpoints are fixed in the same world coordinates as the radios.
        tx, rx = np.asarray(RADIOS)
        x = np.linspace(tx[0], rx[0], 171)
        u = (x - tx[0]) / (rx[0] - tx[0])
        envelope = np.sin(pi * u)
        ripple = np.exp(-(((x - center[0]) / 0.49) ** 2)) * strength
        for j in range(15):
            a = tau * j / 15 + 0.38 * np.sin(t * tau / 4 + u * 3)
            r = envelope * (0.36 + 0.088 * np.cos(4 * pi * u - pi * t) + 0.26 * ripple)
            vertical = r * np.sin(a) + 0.073 * np.sin(18 * u - t * pi + j) * ripple
            path = np.column_stack((x, tx[1] + vertical, tx[2] + r * np.cos(a) * 1.34))
            line(path, (*CYAN, 62 if j % 3 == 0 else 21))
            for k in range(3):
                loc = (0.5 * t + j * 0.133 + k / 3) % 1
                i = round(loc * 170)
                color = GREEN if loc > (center[0] - tx[0]) / (rx[0] - tx[0]) and strength > 0.35 else CYAN
                circle(self.project(path[i]), 1.28, (*color, 180))
        # Individual transverse pulse fronts sweep the path and bend at the subject.
        for k in range(8):
            a = (k / 8 + t * 0.25) % 1
            v = tx + (rx - tx) * a
            local = strength * np.exp(-(((v[0] - center[0]) / 0.58) ** 2))
            radius = sin(a * pi) ** 0.78 * (0.58 + 0.33 * local)
            col = tuple(round(i) for i in (np.array(CYAN) + (np.array(GREEN) - CYAN) * local))
            ring(v, radius, (*col, round(102 * sin(a * pi) ** 0.49)), 1, True)
        for i, p in enumerate([tx, rx]):
            color = [CYAN, GREEN][i]
            circle(self.project(p), 3.5, (*color, 255))
            for j in range(3):
                phase = (t + j / 3) % 1
                ring(p, 0.076 + 0.32 * phase, (*color, round((1 - phase) * 184)), 1.21)
        if strength:
            floor_point = center * [1, 0, 1] + [0, GROUND, 0]
            for j in range(3):
                f = (t * 0.75 + j / 3) % 1
                ring(floor_point, 0.19 + 0.78 * f, (*GREEN, round(strength * (1 - f) * 129)), 1.55)
            for foot in feet:
                if foot[1] < GROUND + 0.094:
                    ring(
                        foot * [1, 0, 1] + [0.056, GROUND, 0],
                        0.109,
                        (*GREEN, round(strength * 158)),
                        1.7,
                    )
            self.cloud(ink, t, pts, strength)
            for a, b in bones:
                line([a, b], (*GREEN, round(149 * strength)), 1.8)
            for p in self.project(joints):
                circle(p, 2.9, (*WHITE, round(233 * strength)))
                circle(p, 4.6, (*GREEN, round(180 * strength)), False)
        # Perform separate soft and sharp passes to keep small details legible.
        haze = (
            ink.resize((self.w // 4, self.h // 4), Image.Resampling.BILINEAR)
            .filter(ImageFilter.GaussianBlur(4 * s))
            .resize(ink.size, Image.Resampling.BILINEAR)
        )
        base = ImageChops.screen(base, haze.point(lambda x: min(x * 1.34, 255)))
        base = ImageChops.screen(base, ink.filter(ImageFilter.GaussianBlur(2.5 * s)))
        base = ImageChops.screen(base, ink)
        self.legend(base, t, strength)
        return base

    def cloud(self, ink, t, points, strength):
        # Surface samples persist across frames. They disperse at the sensor boundary.
        r, hue, noise, drift = self.rand[:, : len(points)]
        height = points[:, 1]
        visibility = np.clip(4 * strength - 2.95 * noise, 0, 1)
        points[:, 0] += (1 - strength) * (r - 0.5) * 1.04
        points[:, 2] += (1 - strength) * (drift - 0.5) * 1.6
        xy = self.project(points)
        scan = np.exp(-(((height - 1.94 * ((t * 0.63) % 1)) / 0.086) ** 2))
        amount = (0.179 + 0.69 * hue + 0.57 * scan) * visibility
        # Subpixel splatting keeps the cloud steady as it travels across pixels.
        lo = np.floor(xy).astype(int)
        blend = xy - lo
        x0, y0 = lo.min(axis=0) - 2
        w, h = lo.max(axis=0) - [x0, y0] + 4
        values = np.zeros((h, w), np.float32)
        for dx in (0, 1):
            for dy in (0, 1):
                weight = (1 - abs(blend[:, 0] - dx)) * (1 - abs(blend[:, 1] - dy))
                np.add.at(values, (lo[:, 1] - y0 + dy, lo[:, 0] - x0 + dx), amount * weight)
        opaque = 1 - np.exp(-values * (self.scale**1.65))
        overlay = np.minimum(
            255,
            opaque[:, :, None] * [98, 210, 88] + np.maximum(values[:, :, None] - 0.95, 0) * [23, 27, 40],
        )
        crop = ink.crop((x0, y0, x0 + w, y0 + h))
        ink.paste(ImageChops.screen(crop, Image.fromarray(overlay.astype("uint8"))), (x0, y0))

    def legend(self, frame, t, strength):
        d = ImageDraw.Draw(frame, "RGBA")
        s = self.scale

        def text(x, y, key, copy, color, anchor="lm"):
            d.text((x * s, y * s), copy, color, font=self.fonts[key], anchor=anchor)

        text(46, 53, "name", "RuView", WHITE)
        text(47, 101, "subtitle", "Wi-Fi motion sensing", (182, 208, 208))
        text(1231, 54, "tag", "SIMULATION", (164, 187, 186), "rm")
        for point, name, direction, col in zip(
            RADIOS, ["Wi-Fi", "ESP32"], [-1, 1], [CYAN, GREEN], strict=False
        ):
            x, y = self.project(point) / s
            anchor = "rm" if direction < 0 else "lm"
            x2 = 144 if direction < 0 else 1128
            # Run the leaders outside the signal path.
            end_y = y + 59
            line = [(x + direction * 8, y + 7), (x + direction * 60, end_y), (x2, end_y)]
            d.line([(a * s, b * s) for a, b in line], fill=(*col, 168), width=max(1, round(s)))
            text(x2 + direction * 10, end_y, "small", name, col, anchor)
        # The strip is normalized visual motion, not a measured trace or a vital sign.
        text(46, 606, "small", "Signal change", WHITE)
        xs = np.linspace(47, 318, 215)
        times = t - 3.25 * (318 - xs) / 271
        a = times * pi
        heights = (2.3 + 15 * activity(times)) * (
            0.74 * np.sin(4 * a) + 0.41 * np.sin(11 * a) + 0.17 * np.cos(24 * a)
        )
        trace = np.column_stack((xs, 653 + heights)) * s
        d.line([47 * s, 653 * s, 318 * s, 653 * s], fill=(170, 225, 207, 58), width=max(1, round(s)))
        d.line(trace.ravel().tolist(), fill=GREEN, width=max(1, round(1.85 * s)), joint="curve")
        x, y = trace[-1]
        d.ellipse((x - 3 * s, y - 3 * s, x + 3 * s, y + 3 * s), fill=WHITE)


def produce(plate, output, *, size=(1440, 810), fps=30):
    from .encode import encode

    shot = Shot(plate)

    def frames():
        for index in range(DURATION * fps):
            frame = shot.frame(index / fps).resize(size, Image.Resampling.LANCZOS)
            if index == 0:
                frame.save(output / "poster.webp", quality=92, method=6)
            yield frame

    encode(output / "product.mp4", frames(), size, fps, crf=20)
