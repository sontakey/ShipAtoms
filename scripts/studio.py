"""Rebuild original editorial illustrations with Blender in background mode."""

import bpy as b, math
from mathutils import Vector
from pathlib import Path

s = b.context.scene
b.ops.object.select_all(action="SELECT")
b.ops.object.delete()
s.render.engine = "CYCLES"
s.cycles.samples = 16
s.cycles.use_denoising = True
s.render.resolution_x = 1120
s.render.resolution_y = 660
s.render.resolution_percentage = 100
s.render.image_settings.file_format = "PNG"
s.render.film_transparent = True


def material(name, color, metal=0.6, rough=0.32):
    m = b.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree.nodes["Principled BSDF"].inputs
    t["Base Color"].default_value = (*color, 1)
    t["Metallic"].default_value = metal
    t["Roughness"].default_value = rough
    return m


black = material("black", (0.012, 0.016, 0.018), 0.23)
mask = material("soldermask", (0.008, 0.095, 0.049))
brass = material("brass", (0.88, 0.48, 0.095), 0.94, 0.23)
tin = material("tinned", (0.5, 0.58, 0.63), 0.85)
cu = material("copper", (0.046, 0.29, 0.12))
abs = material("abs", (0.032, 0.04, 0.043), 0.1)


def cube(loc, dim, m, r=0.025):
    b.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = b.context.object
    o.dimensions = dim
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(m)
    mod = o.modifiers.new("Edge", "BEVEL")
    mod.width = r
    mod.segments = 3
    return o


def cyl(x, y, z, r, h, m):
    b.ops.mesh.primitive_cylinder_add(
        vertices=64, radius=r, depth=h, location=(x, y, z)
    )
    o = b.context.object
    o.data.materials.append(m)
    return o


def aim(o):
    o.rotation_euler = (
        (Vector((0, 0, 0.4)) - o.location).to_track_quat("-Z", "Y").to_euler()
    )


b.ops.object.camera_add(location=(5, -8, 7))
cam = b.context.object
aim(cam)
s.camera = cam
cam.data.type = "ORTHO"
for loc, power, col in [
    ((-4, -3, 7), 780, (0.83, 0.91, 1)),
    ((1, 5, 3), 740, (0.27, 1, 0.52)),
    ((6, 1, 4), 350, (1, 0.85, 0.6)),
]:
    b.ops.object.light_add(type="AREA", location=loc)
    o = b.context.object
    aim(o)
    o.data.energy = power
    o.data.color = col
    o.data.shape = "RECTANGLE"
    o.data.size = 5
    o.data.size_y = 1.3


def render(name, w):
    cam.data.ortho_scale = w
    s.render.filepath = str(Path.cwd() / ".cache" / (name + ".png"))
    b.ops.render.render(write_still=True)


for name in ["silicon", "layers", "insert"]:
    for obj in list(s.objects):
        if obj.type == "MESH":
            b.data.objects.remove(obj, do_unlink=True)
    # Studio black background
    if name == "insert":
        for x, y, h in [(0, -0.38, 1.83), (-1.8, 0.52, 1.38), (1.58, 0.8, 1.23)]:
            cube((x, y, -0.29), (2.4, 2.4, 0.3), abs)
            cyl(x, y, h / 2 - 0.12, 0.59, h, brass)
            for z in [0.15, h * 0.65]:
                for i in range(40):
                    a = math.pi * i / 20
                    o = cube(
                        (x + 0.62 * math.cos(a), y + 0.62 * math.sin(a), z),
                        (0.145, 0.086, h * 0.37),
                        brass,
                        0.021,
                    )
                    o.rotation_euler = (0.32 if z < 0.4 else -0.32, 0, a)
            for z in [h - 0.12, h * 0.43, h * 0.48, 0.01]:
                cyl(x, y, z, 0.63, 0.058, brass)
            cyl(x, y, h - 0.08, 0.397, 0.028, black)
            for i in range(4):
                b.ops.mesh.primitive_torus_add(
                    major_radius=0.397 + i * 0.022,
                    minor_radius=0.018,
                    location=(x, y, h - 0.068 + i * 0.006),
                )
                b.context.object.data.materials.append(brass)
        render(name, 7.8)
        continue
    for k in range(3 if name == "layers" else 1):
        z = k * 0.56 - 0.15
        cube((0, 0, z), (5, 3.15, 0.19), mask, 0.08)
        for side in [-1, 1]:
            for i in range(17):
                x = (i - 8) * 0.266
                cyl(x, side * 1.31, z + 0.103, 0.096, 0.014, brass)
                cyl(x, side * 1.31, z + 0.12, 0.055, 0.022, black)
                cube((x, 0.95 * side, z + 0.102), (0.024, 0.5, 0.006), cu)
                o = cube(
                    (x * 0.8, 0.50 * side, z + 0.102),
                    (0.026, math.hypot(x * 0.4, 0.44), 0.007),
                    cu,
                )
                o.rotation_euler[2] = -math.atan2(x * 0.4, 0.44 * side)
    if name == "silicon":
        cube((0, 0, 0.1), (1.83, 1.72, 0.35), black, 0.06)
        cube((0, 0, 0.285), (1.6, 1.47, 0.035), tin)
        for side in [-1, 1]:
            for i in range(12):
                u = (i - 5.5) * 0.132
                cube((u, side * 0.94, 0.025), (0.074, 0.26, 0.128), tin)
                cube((side * 1.0, u, 0.025), (0.28, 0.073, 0.128), tin)
            for i in range(6):
                y = (i - 2.5) * 0.345
                cube((side * 1.47, y, 0.039), (0.33, 0.18, 0.15), tin)
                cube((side * 1.47, y, 0.05), (0.19, 0.2, 0.167), black)
        cube((2.21, 0, 0.13), (0.9, 1.12, 0.47), tin, 0.09)
        cube((2.664, 0, 0.13), (0.02, 0.97, 0.31), black)
        for i in range(6):
            cube((-2.2 + i * 0.115, 0, -0.031), (0.036, 1.15, 0.03), brass)
        for i in range(5):
            cube(
                (-2.14 + i * 0.115, (-1) ** i * 0.56, -0.031),
                (0.14, 0.035, 0.03),
                brass,
            )
    render(name, 7.4 if name == "silicon" else 8.3)
for obj in list(s.objects):
    if obj.type == "MESH":
        b.data.objects.remove(obj, do_unlink=True)
# Studio black background
cube((0, 0, -0.3), (4.7, 3.1, 0.23), abs, 0.1)
for side in [-1, 1]:
    cube((2.24 * side, 0, 0.15), (0.22, 3.1, 0.94), abs, 0.09)
    cube((0, 1.45 * side, 0.15), (4.55, 0.21, 0.94), abs, 0.09)
    for other in [-1, 1]:
        cyl(1.94 * side, other * 1.14, 0.37, 0.175, 1, tin)
        cyl(1.94 * side, other * 1.14, 0.89, 0.093, 0.022, black)
cube((0, 0, 0.035), (3.55, 2.4, 0.16), mask)
cube((0, 0, 0.195), (1.4, 1.1, 0.19), tin)
for i in range(12):
    cube(((i - 5.5) * 0.255, -0.94, 0.156), (0.17, 0.17, 0.12), brass)
cube((0, 0.28, 1.43), (4.75, 3.2, 0.36), abs, 0.14)
for i in range(12):
    cube(((i - 5.5) * 0.23, 0.26, 1.62), (0.113, 1.71, 0.03), black, 0.015)
for side in [-1, 1]:
    for other in [-1, 1]:
        cyl(1.94 * side, other * 1.14 + 0.28, 1.612, 0.13, 0.027, tin)
        cyl(1.94 * side, other * 1.14 + 0.28, 1.629, 0.073, 0.016, black)
render("body", 8.7)
