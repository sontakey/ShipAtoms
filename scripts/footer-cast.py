"""Run blender -b -P scripts/footer-cast.py from the repository root.
Convert both transparent passes to WebP at quality 91 for public/brand.
"""

import bpy as b, math as m
from mathutils import Matrix

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 24
s.cycles.use_denoising = True
s.cycles.max_bounces = 6
s.render.resolution_x = 1180
s.render.resolution_y = 820
s.render.film_transparent = True
s.world = b.data.worlds.new("Studio")
s.world.color = (0.56, 0.64, 0.61)
s.view_settings.view_transform = "AgX"
s.view_settings.look = "AgX - Medium High Contrast"


def mat(name, color, glass=0):
    a = b.data.materials.new(name)
    a.use_nodes = True
    n = a.node_tree.nodes.get("Principled BSDF")
    for k, v in [
        ("Base Color", (*color, 1)),
        ("Roughness", 0.19 if glass else 0.34),
        ("Transmission Weight", glass),
        ("Coat Weight", 0.24),
        ("IOR", 1.46),
    ]:
        n.inputs[k].default_value = v
    return a


mats = [
    mat("Porcelain", (0.80, 0.92, 0.855)),
    mat("Celadon", (0.245, 0.56, 0.42)),
    mat("Jade", (0.036, 0.245, 0.154)),
    mat("Ice", (0.42, 0.94, 0.77), 0.75),
    mat("Apricot", (1, 0.29, 0.10)),
]
b.ops.mesh.primitive_cube_add(size=1)
base = b.context.object
bev = base.modifiers.new("Eased edges", "BEVEL")
bev.width = 0.085
bev.segments = 4
b.ops.object.modifier_apply(modifier=bev.name)
for f in base.data.polygons:
    f.use_smooth = True
base.modifiers.new("Normals", "WEIGHTED_NORMAL")
base.data.materials.append(mats[0])


def rot(a, d):
    return Matrix.Rotation(a, 4, d)


for i in range(44):
    a = i * m.tau / 44
    frame = (
        rot(a, "Z")
        @ Matrix.Translation((3.45, 0, 0.56 * m.sin(2 * a + 0.4)))
        @ rot(a * 0.5 + 0.17, "Y")
    )
    for j in range(4):
        for k in range(4):
            if j in (1, 2) and k in (1, 2):
                continue
            obj = base.copy()
            s.collection.objects.link(obj)
            local = frame @ Matrix.Translation(((j - 1.5) * 0.51, 0, (k - 1.5) * 0.51))
            r = m.hypot(*local.translation[:2])
            obj.matrix_world = local @ Matrix.Diagonal((0.485, 0.134 * r, 0.485, 1))
            idx = (
                3
                if i in (3, 4, 5, 17, 18, 19, 32, 33, 34)
                else (0 if i < 17 or i >= 35 else 1 if i < 26 else 2)
            )
            if i == 38 and j == 0 and k == 0:
                idx = 4
            obj.material_slots[0].link = "OBJECT"
            obj.material_slots[0].material = mats[idx]
b.data.objects.remove(base, do_unlink=True)


def aim(o):
    o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()


b.ops.object.camera_add(location=(5, -14, 9))
s.camera = b.context.object
aim(s.camera)
s.camera.data.type = "ORTHO"
s.camera.data.ortho_scale = 10.5


def light(p, w, size, color):
    b.ops.object.light_add(type="AREA", location=p)
    l = b.context.object
    l.data.energy = w
    l.data.shape = "DISK"
    l.data.size = size
    l.data.color = color
    aim(l)
    return l


key = light((-4, -5, 9), 1050, 6, (1, 0.96, 0.9))
rim = light((2, 5, 5), 950, 4, (0.77, 1, 0.95))
fill = light((6, -2, 3), 320, 5, (0.9, 0.97, 1))
for step in ["base", "rim"]:
    if step == "rim":
        key.location = (4, -3, 8)
        aim(key)
        rim.location = (-5, 3, 4)
        aim(rim)
    s.render.filepath = "/tmp/shipatoms-cast-" + step + ".png"
    b.ops.render.render(write_still=True)
