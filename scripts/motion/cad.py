"""Import locally supplied CAD, preserving assembly placements and face colors.

Parts are in millimetres until the common scene transform. Component order is
explicit. Separate STL files often use print-bed coordinates, so the producer
must check the alignment in the assembled preview.
"""

import json
import re
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path

import numpy as np

from .studio import ROOT, Scene, view


@dataclass
class Part:
    name: str
    vertices: np.ndarray
    faces: np.ndarray
    color: str | None = None


def hex_color(color):
    if color is None:
        return None
    return "".join(f"{round(v * 255):02x}" for v in color.toTuple()[:3])


def step_parts(path):
    import cadquery as cq

    try:
        model = cq.Assembly.importStep(str(path))
    except ValueError as exc:
        if "does not contain an assembly" not in str(exc):
            raise
        solids = cq.importers.importStep(str(path)).solids().vals()
        model = [(shape, f"Solid {i}", cq.Location(), None) for i, shape in enumerate(solids)]

    for shape, name, location, color in model:
        # Tessellate face groups in the same frame as their parent assembly.
        leaf = getattr(model, "objects", {}).get(name.rsplit("/", 1)[-1])
        colors = getattr(leaf, "_subshape_colors", {})
        groups = {}
        for face in shape.Faces():
            key = hex_color(colors.get(face, color))
            groups.setdefault(key, []).append(face)
        items = []
        for key, surfaces in groups.items():
            mesh = cq.Compound.makeCompound(surfaces).moved(location)
            vertices, indices = mesh.tessellate(0.015, 0.12)
            items.append(Part(name, np.array([v.toTuple() for v in vertices]), np.array(indices), key))
        yield items


def mesh_parts(path):
    import trimesh

    model = trimesh.load_scene(path, allow_remote=False)
    for node in sorted(model.graph.nodes_geometry):
        transform, name = model.graph[node]
        mesh = model.geometry[name].copy()
        if not isinstance(mesh, trimesh.Trimesh):
            raise TypeError(f"Expected a triangle mesh in {path.name}")
        mesh.apply_transform(transform)
        # STL is conventionally mm. 3MF can declare a different unit.
        if mesh.units:
            mesh.convert_units("mm")
        color = None
        if path.suffix.lower() == ".glb":
            material = getattr(mesh.visual, "material", None)
            if getattr(material, "baseColorTexture", None) is not None:
                raise ValueError("Textured GLB materials need a dedicated scene")
            factor = getattr(material, "baseColorFactor", None)
            if factor is not None:
                # glTF baseColorFactor is linear, unlike a STEP swatch.
                rgb = np.asarray(factor[:3], dtype=float) / 255
                srgb = np.where(rgb <= 0.0031308, 12.92 * rgb, 1.055 * rgb ** (1 / 2.4) - 0.055)
                color = "".join(f"{round(x * 255):02x}" for x in srgb)
        yield [Part(str(node), np.asarray(mesh.vertices), np.asarray(mesh.faces), color)]


def vector(value):
    vec = np.asarray(value, dtype=float)
    if vec.shape != (3,) or not np.isfinite(vec).all():
        raise ValueError(f"Expected three finite coordinates, got {value}")
    return vec


def load(path, rotation=(0, 0, 0), offset=(0, 0, 0)):
    """Return a list of parts, each made of one or more material regions."""
    path = Path(path)
    fmt = path.suffix.lower()
    if fmt not in {".step", ".stp", ".stl", ".3mf", ".glb"}:
        raise ValueError(f"Expected STEP, STP, STL, 3MF or GLB, got {path.name}")
    parts = list((step_parts if fmt in {".step", ".stp"} else mesh_parts)(path))
    if not parts:
        raise ValueError(f"No parts in {path.name}")
    # Extrinsic XYZ in degrees, followed by translation in source millimetres.
    transform = np.eye(3)
    for axis, angle in enumerate(np.deg2rad(vector(rotation))):
        i, j = (axis + 1) % 3, (axis + 2) % 3
        c, s = np.cos(angle), np.sin(angle)
        matrix = np.eye(3)
        matrix[i, i], matrix[i, j], matrix[j, i], matrix[j, j] = c, -s, s, c
        transform = matrix @ transform
    for part in parts:
        if not part:
            raise ValueError(f"Empty part in {path.name}")
        for piece in part:
            if (
                not piece.vertices.size
                or not piece.faces.size
                or not np.isfinite(piece.vertices).all()
                or piece.faces.min() < 0
                or piece.faces.max() >= len(piece.vertices)
            ):
                raise ValueError(f"Invalid mesh for {piece.name}")
            piece.vertices = piece.vertices @ transform.T + vector(offset)
    return parts


def inspect(paths):
    for i, part in enumerate(part for path in paths for part in load(path)):
        points = np.vstack([p.vertices for p in part])
        colors = ", ".join(p.color or "default" for p in part)
        print(
            f"{i:3}  {part[0].name}  {np.round(points.min(0), 3)} to "
            f"{np.round(points.max(0), 3)} mm  ·  {colors}"
        )


def basis(right, up):
    def axis(label):
        if not re.fullmatch(r"-?[xyz]", label):
            raise ValueError(f"Invalid axis {label}")
        return np.eye(3)["xyz".index(label[-1])] * (-1 if label.startswith("-") else 1)

    x, y = axis(right), axis(up)
    if np.dot(x, y):
        raise ValueError("Right and up axes must be perpendicular")
    return np.array([x, y, np.cross(x, y)])


def model_path(root, item):
    if "registered" in item:
        registry = json.loads((ROOT / "data/3d-models-registry.json").read_text())
        model = next((m for m in registry if m["slug"] == item["registered"]), None)
        if (
            not model
            or model["kind"] != "product"
            or model.get("exactProductMatch") is not True
            or model["verification"]["status"] != "verified"
        ):
            raise ValueError("Expected a registered, verified product")
        path = ROOT / model["assetPath"]
        if sha256(path.read_bytes()).hexdigest() != model["sha256"]:
            raise ValueError(f"{path.name} differs from the verified mesh")
        return path
    name = item["file"]
    path = root / name
    if (
        not name
        or Path(name).name != name
        or path.is_symlink()
        or path.resolve().parent != root.resolve()
        or not path.is_file()
    ):
        raise ValueError(f"Missing or non-local model {path.name}")
    return path


def layers(root, recipe):
    parts = []
    for item in recipe["models"]:
        path = model_path(root, item)
        parts.extend(load(path, item.get("rotation", [0] * 3), item.get("offset", [0] * 3)))
    indices = [i for step in recipe["steps"] for i in step["parts"]]
    if any(type(i) is not int for i in indices) or sorted(indices) != list(range(len(parts))):
        raise ValueError("Every part must appear exactly once in the assembly steps")
    orient = basis(recipe.get("right", "x"), recipe.get("up", "z"))
    points = np.vstack([piece.vertices for part in parts for piece in part]) @ orient.T
    origin = (points.max(0) + points.min(0)) / 2
    origin[1] = points[:, 1].min()
    for part in parts:
        for piece in part:
            piece.vertices = (piece.vertices @ orient.T - origin) / 1000
    return [[p for i in step["parts"] for p in parts[i]] for step in recipe["steps"]]


def ease(v):
    t = max(0, min(1, v))
    return t * t * t * (10 + t * (-15 + 6 * t))


def opening(u, count):
    """Lift the outermost layer first, then lift each remaining stack as one."""
    moves = max(1, count - 1)
    return [
        sum(ease((u * moves - i - 0.10) / 0.8) for i in range(count - 1 - j, count - 1))
        for j in range(count)
    ]


def product_scene(root, recipe, frames=90, fps=30):
    groups = layers(root, recipe)
    if not groups or any(not group for group in groups):
        raise ValueError("Every step needs at least one part")
    scene = Scene()
    bounds = []
    for i, (group, step) in enumerate(zip(groups, recipe["steps"], strict=False)):
        start = len(scene.nodes)
        for j, p in enumerate(group):
            mat = step.get("swatches", {}).get(p.color, step.get("color", p.color or "b8d4c7"))
            if not re.fullmatch("[a-fA-F0-9]{6}", mat):
                raise ValueError(f"Invalid material color {mat}")
            name = f"piece_{i}_{j}"
            scene.paint(name, mat, step.get("roughness", 0.38), step.get("metal", 0))
            scene.mesh(name, np.round(p.vertices, 8).tolist(), p.faces.ravel().tolist())
            scene.add(name, name, (0, 0, 0))
        children = scene.nodes[start:]
        scene.nodes[start:] = [{"type": "node", "name": f"layer_{i}", "children": children}]
        points = np.vstack([piece.vertices for piece in group])
        bounds.append(
            np.array(np.meshgrid(*zip(points.min(0), points.max(0), strict=False))).reshape(3, -1).T
        )

    bounds = np.stack(bounds)
    span = np.ptp(bounds.reshape(-1, 3), axis=0).max()
    if not np.isfinite(span) or span <= 0.0001:
        raise ValueError("Check the model units and extents")
    gap = span * recipe.get("spacing", 0.34)
    if not 0 < gap < 10 * span:
        raise ValueError("Invalid layer spacing")

    def pose(u):
        a = ease(u)
        heights = np.array(opening(u, len(groups))) * gap
        xyz = bounds.copy()
        xyz[:, :, 1] += heights[:, None]
        points = xyz.reshape(-1, 3)
        # Frame both ends exactly, with a slow continuous change of viewpoint.
        azimuth = -33 + a * 16 if len(groups) > 1 else -42 + 84 * a
        elevation = 42 - 18 * a if len(groups) > 1 else 30 + 15 * a
        right, up, direction = np.array(view(azimuth, elevation, 1))
        projected = points @ np.array([right, up]).T
        mid = (projected.max(0) + projected.min(0)) / 2
        target = right * mid[0] + up * mid[1]
        width, height = np.ptp(projected, axis=0)
        # A differentiable max keeps the dolly from jerking as the aspect changes.
        w, h = width * 1.20, height * (16 / 9) * 1.19
        width = (w + h + np.hypot(w - h, span * 0.17)) * 0.5
        return heights, (target + direction * width * 3).tolist(), target.tolist(), float(width)

    poses = [pose(i / frames) for i in range(frames + 1)]

    def track(path, item):
        scene.tracks.append({"path": path, "keys": [[i / fps, item(p)] for i, p in enumerate(poses)]})

    for i in range(len(groups)):
        track(["nodes", f"layer_{i}", "translation"], lambda p, i=i: [0, float(p[0][i]), 0])
    scene.materials["lens"] = {
        "program": "std/camera",
        "inputs": {
            "projection": "ortho",
            "ortho_scale": poses[0][3],
            "clip_start": span * 0.002,
            "clip_end": poses[-1][3] * 12,
        },
    }
    scene.nodes.append(
        {
            "type": "camera",
            "name": "camera",
            "material": "lens",
            "translation": poses[0][1],
            "target": poses[0][2],
        }
    )
    track(["nodes", "camera", "translation"], lambda p: p[1])
    track(["nodes", "camera", "target"], lambda p: p[2])
    track(["materials", "lens", "inputs", "ortho_scale"], lambda p: p[3])
    scene.paint("mat", "0e171a", 0.84, 0.08)
    scene.box("mat", (0, -span * 0.05, 0), (span * 60, span * 0.1, span * 60))
    scene.nodes.append(
        {"type": "light", "shape": "environment", "energy": 0.20, "color": [0.77, 0.86, 1]}
    )
    top = bounds[:, :, 1].max() + gap * (len(groups) - 1)

    def softbox(pos, dims, power, tint):
        scene.area(
            [v * span + (top if i == 1 else 0) for i, v in enumerate(pos)],
            (0, top / 2, 0),
            [d * span for d in dims],
            power * span**2,
            tint,
        )

    softbox((-1.6, 1.4, 1.5), (1.35, 1.45), 76, "fff8ed")
    softbox((1.7, 1.28, -1.1), (1.6, 0.45), 80, "9bcdfe")
    softbox((-0.67, 0.56, -1.65), (0.5, 1.21), 42, "adffda")
    softbox((1.34, 0.22, 1.53), (1.23, 0.6), 28, "fce4c5")
    # Place labels on actual vertices, through the same camera as the Vork take.
    anchors = []
    for heights, position, target, width in poses:
        back = np.subtract(position, target)
        back /= np.linalg.norm(back)
        right = np.cross([0, 1, 0], back)
        right /= np.linalg.norm(right)
        up = np.cross(back, right)
        xy = []
        for i, group in enumerate(groups):
            points = np.vstack([m.vertices for m in group]) + [0, heights[i], 0] - target
            projected = (points @ np.array([right, -up]).T) / width
            side = -1 if i % 2 == 0 and i < len(groups) - 1 else 1
            anchor = projected[(projected[:, 0] * side).argmax()]
            xy.append(tuple(np.round(anchor * 1440 + [720, 405]).astype(int)))
        anchors.append(xy)
    return scene, anchors
