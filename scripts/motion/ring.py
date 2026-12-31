"""Build a single continuous rounded ring inside Blender for the MCP illustration."""

import json
import math
import sys
from pathlib import Path

import bpy


def ring():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Four contours form a watertight tile with a central opening.
    n = 128
    vertices, faces = [], []
    for radius, z in [(0.74, -0.026), (0.74, 0.026), (0.39, 0.026), (0.39, -0.026)]:
        for i in range(n):
            a = math.tau * i / n
            x, y = math.cos(a), math.sin(a)
            scale = radius / (x**8 + y**8) ** 0.125
            vertices.append((x * scale, y * scale, z))
    for group in range(4):
        lo, hi = n * group, n * ((group + 1) % 4)
        for i in range(n):
            j = (i + 1) % n
            faces.append((lo + i, lo + j, hi + j, hi + i))
    mesh = bpy.data.meshes.new("Rounded square ring")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for face in mesh.polygons:
        face.use_smooth = True
    bevel = obj.modifiers.new("Soft ceramic edges", "BEVEL")
    bevel.width, bevel.segments = 0.012, 5
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = math.radians(45)
    normals = obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    normals.weight = 50
    mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    mesh.calc_loop_triangles()

    def y_up(v):
        return [round(val, 7) for val in [v.x, v.z, -v.y]]

    return {
        "points": [y_up(v.co) for v in mesh.vertices],
        "normals": [y_up(v.normal) for v in mesh.vertices],
        "indices": [i for triangle in mesh.loop_triangles for i in triangle.vertices],
    }


if __name__ == "__main__":
    path = Path(sys.argv[sys.argv.index("--") + 1])
    path.write_text(json.dumps(ring(), separators=(",", ":")))
