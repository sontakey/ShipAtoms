"""Vork scene helpers. Lengths are metres, Y is up, and colors are sRGB hex."""

import json
import math
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def font_path(mono=False):
    name = "field-mono.woff2" if mono else "switzer-600.woff2"
    return str(ROOT / "public" / "fonts" / name)


def rgb(hex_color):
    values = (int(hex_color[i : i + 2], 16) / 255 for i in (0, 2, 4))
    return [round(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4, 7) for v in values]


def tool(name):
    override = os.getenv("SHIPATOMS_" + name.upper())
    if override:
        return str(Path(override).expanduser().resolve())
    bundled = Path.home() / ".local/lib/vork/vork-media" / name
    if name in ("ffmpeg", "ffprobe") and bundled.is_file():
        return str(bundled)
    exe = shutil.which(name)
    if not exe:
        raise RuntimeError(f"{name} is required to produce movies. See scripts/motion/README.md.")
    return exe


def run(*cmd, **kwargs):
    return subprocess.run([str(item) for item in cmd], check=True, **kwargs)


def view(azimuth, elevation, width, target=(0, 0, 0)):
    """Orthographic basis shared by the scene camera and projected overlays."""
    a, e = math.radians(azimuth), math.radians(elevation)
    ca, sa, ce, se = math.cos(a), math.sin(a), math.cos(e), math.sin(e)
    return (ca, 0, -sa), (-sa * se, ce, -ca * se), (sa * ce, se, ca * ce)


class Scene:
    def __init__(self):
        self.nodes = []
        self.geometry = {}
        self.materials = {}
        self.buffers = {}
        self._keys = {}
        self.tracks = []

    def paint(self, name, color, roughness=0.48, metal=0.0, emission=0.0):
        values = {"base_color": rgb(color), "specular_roughness": roughness, "base_metalness": metal}
        if emission:
            values.update(emission_color=rgb(color), emission_luminance=emission)
        self.materials[name] = {"inputs": values}
        return name

    def add(self, shape, material, pos, rotation=None, **attrs):
        if material not in self.materials:
            self.paint(material, material)
        if isinstance(shape, dict):
            key = json.dumps(shape, sort_keys=True)
            if key not in self._keys:
                n = "geom_" + str(len(self._keys))
                self._keys[key] = n
                self.geometry[n] = shape
            shape = self._keys[key]
        node = dict(type="mesh", geometry=shape, materials=[material], translation=pos, **attrs)
        if rotation is not None:
            node["rotation"] = {"euler": rotation}
        self.nodes.append(node)
        return node

    def box(self, color, pos, size, bevel=0, rotation=None, **attrs):
        assert min(size) > 0
        shape = {"std": "box", "size": size}
        if bevel:
            shape.update(std="rounded_box", radius=min(bevel, min(size) * 0.495), segments=5)
        return self.add(shape, color, pos, rotation, **attrs)

    def cylinder(self, color, pos, radius, height, rotation=None, **attrs):
        return self.add(
            {"std": "cylinder", "radius": radius, "height": height, "segments": 48},
            color,
            pos,
            rotation,
            **attrs,
        )

    def lathe(self, color, pos, profile, rotation=None):
        return self.add({"std": "revolve", "profile": profile, "segments": 52}, color, pos, rotation)

    def ball(self, color, pos, size, rotation=None):
        return self.add(
            {"std": "sphere", "radius": 1, "segments": 24, "rings": 16}, color, pos, rotation, scale=size
        )

    def camera(self, azimuth, elevation, width, target, name="camera"):
        direction = view(azimuth, elevation, width, target)[2]
        pos = [v + d * width * 2.5 for v, d in zip(target, direction, strict=False)]
        self.nodes.append(
            {
                "type": "camera",
                "name": name,
                "target": target,
                "translation": pos,
                "material": {
                    "program": "std/camera",
                    "inputs": {
                        "projection": "ortho",
                        "ortho_scale": width,
                        "clip_start": 0.0005,
                        "clip_end": max(50, width * 6),
                    },
                },
            }
        )

    def area(self, pos, target, dims, power, color="ffffff"):
        self.nodes.append(
            {
                "type": "light",
                "shape": "rectangle",
                "size": dims[0],
                "size_y": dims[1],
                "translation": pos,
                "target": target,
                "color": rgb(color),
                "energy": power,
                "visible_camera": False,
            }
        )

    def mesh(self, name, points, indices, normals=None):
        position = name + "_p"
        index = name + "_i"
        self.buffers[position] = {"type": "vec3", "data": points}
        self.buffers[index] = {"type": "u32", "data": indices}
        attributes = {"POSITION": position}
        if normals is not None:
            attributes["NORMAL"] = name + "_n"
            self.buffers[name + "_n"] = {"type": "vec3", "data": normals}
        self.geometry[name] = {"attributes": attributes, "indices": index}
        return name

    def write(self, path, resolution, fps=24, duration=1, background=None):
        render = {"resolution": resolution, "fps": fps, "duration": duration}
        if background is not None:
            render["background"] = background
        doc = {
            "version": 2,
            "geometry": self.geometry,
            "materials": self.materials,
            "buffers": self.buffers,
            "nodes": self.nodes,
            "render": render,
        }
        if self.tracks:
            doc["animation"] = [{"tracks": self.tracks}]
        Path(path).write_text(json.dumps(doc, separators=(",", ":"), allow_nan=False) + "\n")


def render(scene, output, *, samples, profile="std/path", at=None, frames=None):
    """Require fresh sidecars. A successful exit with a substitution is insufficient."""
    exe = tool("vork")
    run(exe, "check", scene, "--profile", profile)
    output = Path(output)
    if output.exists():
        raise FileExistsError(f"Render to a fresh path: {output}")
    meta = Path(str(output) + ".meta.json") if output.suffix else output / "meta.json"
    if frames and not output.suffix:
        meta = output / f"{frames[0]:06}-{frames[1]:06}.meta.json"
    if meta.exists():
        raise FileExistsError(f"Existing render report: {meta}")
    cmd = [exe, "render", scene, "--profile", profile, "--set", f"samples={samples}", "--out", output]
    if at is not None:
        cmd.extend(["--at", at])
    if frames is not None:
        cmd.extend(["--frame-start", frames[0], "--frame-end", frames[1]])
    run(*cmd)
    report = json.loads(meta.read_text())
    if report.get("warnings"):
        raise ValueError(f"Render warnings for {output}: {report['warnings']}")
    exposure = report["exposure"]
    if exposure["worst_clipped"]["share"] > 0.02 or exposure["near_black"] > 0.9:
        raise ValueError(f"Check the lighting for {output}: {exposure}")
    return report
