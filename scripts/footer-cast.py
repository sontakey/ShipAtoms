"""Render the ShipAtoms footer with Blender Cycles. See scripts/motion/README.md."""

import argparse
import math as m
import sys
from pathlib import Path

import bpy as b
from mathutils import Matrix, Vector

FPS, FRAMES = 30, 300
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("directory", type=Path)
parser.add_argument("--draft", action="store_true")
parser.add_argument("--optix", action="store_true")
parser.add_argument("--frames", nargs="+", type=int, choices=range(FRAMES), metavar="N")
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
output = args.directory.resolve()
if ROOT / "public" in (output, *output.parents):
    raise ValueError("Review the film outside public first")
output.mkdir(exist_ok=False, parents=True)

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
s.render.engine = "CYCLES"
if args.optix:
    preferences = b.context.preferences.addons["cycles"].preferences
    preferences.compute_device_type = "OPTIX"
    preferences.refresh_devices()
    for device in preferences.devices:
        device.use = device.type == "OPTIX"
    if not any(device.use for device in preferences.devices):
        raise RuntimeError("No OptiX device available")
    s.cycles.device = "GPU"
s.render.use_persistent_data = True
s.cycles.samples = 5 if args.draft else 36
s.cycles.adaptive_threshold = 0.03
s.cycles.adaptive_min_samples = 4 if args.draft else 8
s.cycles.use_denoising = True
s.cycles.denoiser = "OPENIMAGEDENOISE"
s.cycles.max_bounces = 6
s.cycles.diffuse_bounces = 2
s.cycles.glossy_bounces = 2
s.render.resolution_x = 1152
s.render.resolution_y = 800
s.render.resolution_percentage = 40 if args.draft else 100
s.render.film_transparent = True
s.render.image_settings.compression = 15
s.world = b.data.worlds.new("Studio")
s.world.color = (0.56, 0.64, 0.61)
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"

# Reuse one beveled ceramic tile. Object color holds its tint and glass weight.
porcelain = (0.80, 0.92, 0.855, 0)
celadon = (0.245, 0.56, 0.42, 0)
jade = (0.036, 0.245, 0.154, 0)
ice = (0.42, 0.94, 0.77, 0.75)
apricot = (1.0, 0.175, 0.045, 0)
mint = (0.008, 0.66, 0.32, 0)
ink = (0.021, 0.266, 0.14, 0)
material = b.data.materials.new("Glaze")
material.use_nodes = True
tree = material.node_tree
surface = tree.nodes.get("Principled BSDF").inputs
info = tree.nodes.new("ShaderNodeObjectInfo")
tree.links.new(info.outputs["Color"], surface["Base Color"])
tree.links.new(info.outputs["Alpha"], surface["Transmission Weight"])
surface["Roughness"].default_value = 0.29
surface["Coat Weight"].default_value = 0.24
surface["IOR"].default_value = 1.46
b.ops.mesh.primitive_cube_add(size=1)
base = b.context.object
bevel = base.modifiers.new("Eased edges", "BEVEL")
bevel.width = 0.085
bevel.segments = 4
b.ops.object.modifier_apply(modifier=bevel.name)
for face in base.data.polygons:
    face.use_smooth = True
base.modifiers.new("Normals", "WEIGHTED_NORMAL")
b.ops.object.modifier_apply(modifier="Normals")
base.data.materials.append(material)


def aim(obj):
    obj.rotation_euler = (-obj.location).to_track_quat("-Z", "Y").to_euler()


def light(point, watts, size, color):
    b.ops.object.light_add(type="AREA", location=point)
    lamp = b.context.object
    lamp.data.energy = watts
    lamp.data.shape = "DISK"
    lamp.data.size = size
    lamp.data.color = color
    aim(lamp)


light((-4, -5, 9), 1050, 6, (1, 0.96, 0.9))
light((2, 5, 5), 950, 4, (0.77, 1, 0.95))
light((6, -2, 3), 320, 5, (0.9, 0.97, 1))
b.ops.object.camera_add(location=(5, -14, 9))
s.camera = b.context.object
aim(s.camera)
s.camera.data.type = "ORTHO"
s.camera.data.ortho_scale = 11
world = s.camera.rotation_euler.to_matrix()
view = world.transposed()


def rot(angle, axis):
    return Matrix.Rotation(angle, 3, axis)


def ring(phase):
    # The original half twist. Move the wave and the seam together so the
    # section stays closed while the studio lights travel across the bevels.
    turn = 0.22 * m.sin(phase)
    twist = 0.36 * m.sin(phase)
    for i in range(44):
        a = i * m.tau / 44
        orbit = view @ rot(a + turn, "Z")
        height = 0.56 * m.sin(2 * a + 0.4 - 0.64 * m.sin(phase))
        center = orbit @ Vector((3.45, 0, height))
        center.y += 0.044 + 0.058 * m.sin(phase * 2)
        roll = rot(a * 0.5 + 0.17 + twist, "Y")
        glaze = porcelain if i < 17 or i >= 35 else celadon if i < 26 else jade
        if i in (3, 4, 5, 17, 18, 19, 32, 33, 34):
            glaze = ice
        for j in range(4):
            for k in range(4):
                if j in (1, 2) and k in (1, 2):
                    continue
                offset = roll @ Vector(((j - 1.5) * 0.51, 0, (k - 1.5) * 0.51))
                size = Vector((0.485, (3.45 + offset.x) * 0.134, 0.485))
                color = apricot if (i, j, k) == (38, 0, 0) else glaze
                yield (
                    center + orbit @ offset,
                    (orbit @ roll).to_quaternion(),
                    size,
                    color,
                )


def emblem():
    # The five arms of public/brand/shipatoms-mark.svg wrap around the orange
    # core. A shared 13-cell isometric grid joins adjacent arms without overlaps.
    iso = Matrix(
        (
            Vector((1, 1, 0)).normalized(),
            Vector((-1, 1, 2)).normalized(),
            Vector((1, -1, 1)).normalized(),
        )
    )
    for x in range(-6, 7):
        for y in range(-6, 7):
            for z in range(-6, 7):
                top = z >= 4 and (y >= 4 or (x <= -4 and y >= 2))
                side = x >= 4 and y >= 4
                foot = z <= -4 and (x >= 4 or y <= -4)
                end = x <= -4 and y <= -4 and z <= -1
                if top or side or foot or end:
                    pos = iso @ Vector((x, y, z)) * 0.302
                    yield (
                        pos,
                        iso.to_quaternion(),
                        Vector((0.289,) * 3),
                        mint if top else ink,
                    )
    for x in range(4):
        for y in range(4):
            for z in range(4):
                pos = iso @ Vector((x - 1.5, y - 1.5, z - 1.5)) * 0.32
                yield pos, iso.to_quaternion(), Vector((0.312,) * 3), apricot
    # The three loose pixels at the open end have a shallower perspective.
    face = rot(-0.08, "Z") @ rot(0.24, "X") @ rot(-0.23, "Y")
    for x, y, w, depth, color in [
        (-2.48, 2.01, 0.32, 3, mint),
        (-1.60, 0.715, 0.352, 3, apricot),
        (-2.91, 0.69, 0.292, 2, mint),
    ]:
        for i in range(2):
            for j in range(2):
                for k in range(depth):
                    pos = face @ Vector(
                        (i - 0.5, j - 0.5, (k - (depth - 1) / 2) * 2 / depth)
                    )
                    yield (
                        Vector((x, y, 0)) + pos * w,
                        face.to_quaternion(),
                        Vector((w * 0.96, w * 0.96, w * 1.92 / depth)),
                        color,
                    )


def smooth(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def angle(point):
    return m.atan2(point.y * 1.35, point.x)


# Pair in angular order, reserving a visible center position for the leader.
opening = list(ring(0))
targets = list(emblem())
assert len(opening) == len(targets) == 528, len(targets)
leader = next(i for i, (_, _, _, color) in enumerate(opening) if color == apricot)
heart = max(
    range(len(targets)),
    key=lambda i: targets[i][0].z if targets[i][3] == apricot else -10,
)
sources = sorted(
    (i for i in range(528) if i != leader), key=lambda i: angle(opening[i][0])
)
sockets = sorted(
    (i for i in range(528) if i != heart), key=lambda i: angle(targets[i][0])
)
pairs = dict(zip(sources, sockets))
pairs[leader] = heart
# Choose equivalent faces once. Otherwise shortest-path interpolation can
# flip through 180 degrees as the starting and ending poses both turn.
symmetries = [
    (rot(k * m.pi / 2, "Z") @ rot(flip, "X")).to_quaternion()
    for k in range(4)
    for flip in (0, m.pi)
]
for source, socket in pairs.items():
    p, q, scale, color = targets[socket]
    aligned = max(
        (q @ axis for axis in symmetries), key=lambda r: abs(opening[source][1].dot(r))
    )
    targets[socket] = p, aligned, scale, color
tiles = []
for _ in opening:
    tile = base.copy()
    s.collection.objects.link(tile)
    tile.rotation_mode = "QUATERNION"
    tiles.append(tile)
b.data.objects.remove(base, do_unlink=True)


def pose(frame):
    t = frame / FPS
    phase = frame * m.tau / FRAMES
    yaw = rot(0.20 * m.sin(phase * 2), "Y") @ rot(0.07 * m.sin(phase * 2), "X")
    drift = Vector((0.21, 0.068 * m.sin(phase * 2), 0))
    for i, (start, q1, size1, glaze) in enumerate(ring(phase)):
        target, q2, size2, tint = targets[pairs[i]]
        end = yaw @ target + drift
        # Front to back, then back to front. Carry one orange bit through both
        # handoffs while the surrounding ceramic breaks into curved streams.
        offset = (1 - m.cos((i // 12 - 38) * m.tau / 44)) * 0.63
        fine = (i % 12) / 11
        delay = offset + 0.35 * fine
        if i == leader:
            u = smooth((t - 0.28) / 1.54) * smooth((9.68 - t) / 1.68)
        else:
            u = smooth((t - 0.71 - delay) / 2.0) * smooth((9.36 - t - delay) / 2.10)
        arc = m.sin(m.pi * u)
        sweep = 1 if t < 5 else -1
        pos = start.lerp(end, u)
        q = q1.slerp(yaw.to_quaternion() @ q2, u)
        size = size1.lerp(size2, u)
        if i == leader:
            pos += Vector((0.64 * sweep, 0.26, 1.36)) * arc
            size *= 1 + 0.28 * arc
        else:
            pos.y *= 1.45
            pos = rot(sweep * arc * (0.54 + 0.63 * fine), "Z") @ pos
            pos *= 1 + arc * (0.044 + 0.16 * m.sin(i * 2.4))
            pos.y /= 1.45 + 0.16 * arc
            pos.y -= 0.14 * arc
            pos.z += 0.88 * arc * m.sin(i * 3.47)
            q = rot(arc * 2.4, "Y").to_quaternion() @ q
            size *= 1 - (0.52 + 0.32 * fine) * arc**0.60
        tile = tiles[i]
        tile.location = world @ pos
        tile.rotation_quaternion = world.to_quaternion() @ q
        tile.scale = size
        f = smooth((u - 0.29) / 0.46)
        tile.color = tuple(a * (1 - f) + b * f for a, b in zip(glaze, tint))


def check_motion():
    # Check every pose before committing to a render, including the unencoded
    # endpoint. The browser feathers the outside of the film into the page.
    half = s.camera.data.ortho_scale * 0.5
    limits = (half * 0.90, half * s.render.resolution_y / s.render.resolution_x * 0.92)
    previous = None
    for frame in range(FRAMES + 1):
        pose(frame)
        current = []
        for i, tile in enumerate(tiles):
            q = tile.rotation_quaternion.copy()
            p = view @ tile.location
            axes = view @ q.to_matrix()
            size = tile.scale.copy()
            for dim, limit in enumerate(limits):
                reach = sum(abs(axes[dim][j]) * size[j] for j in range(3)) / 2
                if abs(p[dim]) + reach > limit:
                    raise ValueError(f"Frame {frame}, tile {i} touches the edge fade")
            if previous:
                last, rotation, _ = previous[i]
                if (last - p).length > 0.34 or abs(rotation.dot(q)) < m.cos(
                    m.radians(6)
                ):
                    raise ValueError(f"Frame {frame}, tile {i} jumps")
            current.append((p, q, size))
        if frame == 0:
            first = current
        previous = current
    for (p, q, size), (end, rotation, scale) in zip(first, current):
        if (
            (p - end).length > 1e-5
            or (size - scale).length > 1e-5
            or abs(q.dot(rotation)) < 0.99999
        ):
            raise ValueError("Loop does not close")


check_motion()
for frame in args.frames or range(FRAMES):
    pose(frame)
    s.render.filepath = str(output / f"{frame:04}.png")
    b.ops.render.render(write_still=True)
