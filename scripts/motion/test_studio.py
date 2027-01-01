"""Local geometry, registration and export checks. No GPU or network required."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np

from . import cad, ruview, sculpture
from .__main__ import export
from .scenery import build
from .sets import SETS
from .studio import ROOT, view


class FilmTests(unittest.TestCase):
    def test_project_sets_share_the_overlay_lens(self):
        for name, spec in SETS.items():
            with self.subTest(set=name):
                scene = build(spec)
                [camera] = [node for node in scene.nodes if node["type"] == "camera"]
                azimuth, elevation, width, height = spec["camera"]
                lens = camera["material"]["inputs"]
                self.assertEqual(lens["projection"], "ortho")
                self.assertEqual(lens["ortho_scale"], width)
                self.assertEqual(tuple(camera["target"]), (0, height, 0))
                axes = np.array(view(azimuth, elevation, width))
                direction = np.subtract(camera["translation"], camera["target"])
                np.testing.assert_allclose(direction / np.linalg.norm(direction), axes[2])
                # The corners of the stage can reach into the background.
                # Its center and moving subject must remain inside the shot.
                for y in (0.14, 1.8):
                    x, v, _ = axes @ np.array([0, y - height, 0])
                    self.assertLess(abs(x), width / 2)
                    self.assertLess(abs(v), width * 9 / 32)
                self.assertTrue(scene.geometry)
                json.dumps(scene.nodes, allow_nan=False)

    def test_walking_contact_and_reach(self):
        last = None
        for t in np.linspace(0, 8, 481):
            bones, _, _, _, feet = ruview.gait(t)
            self.assertAlmostEqual(min(f[1] for f in feet), ruview.GROUND + 0.072)
            for i in (3, 4, 9, 10):
                start, end, *_ = bones[i]
                self.assertAlmostEqual(np.linalg.norm(start - end), 0.454)
            if last is not None:
                for before, after in zip(last, feet, strict=True):
                    if before[1] == after[1]:
                        np.testing.assert_allclose(before, after, atol=1e-8)
            last = feet

    def test_ring_clearance_and_loop(self):
        for t in np.linspace(0, sculpture.SECONDS, 241):
            positions = [sculpture.pose(t, i)[0] for i in range(sculpture.COUNT)]
            y = np.asarray(positions)[:, 1]
            self.assertAlmostEqual(y[0], 0.026)
            self.assertGreaterEqual(np.diff(y).min(), 0.054 - 1e-9)
        for i in range(sculpture.COUNT):
            for start, end in zip(
                sculpture.pose(0, i), sculpture.pose(sculpture.SECONDS, i), strict=True
            ):
                if isinstance(start, dict):
                    start, end = start["euler"], end["euler"]
                np.testing.assert_allclose(start, end, atol=1e-9)

    def test_export_matches_approved_bytes_and_preserves_existing_work(self):
        with tempfile.TemporaryDirectory() as folder:
            saved = Path(folder) / "test.mp4"
            # A source refresh may put the actual page back on an illustration.
            review = json.loads((ROOT / "data/project-films.json").read_text())["ruvnet--ruview"]
            with patch("scripts.motion.__main__.project", return_value=review):
                export("ruvnet--ruview", saved)
            self.assertEqual(
                saved.read_bytes(), (ROOT / "public/motion/ruvnet--ruview/product.mp4").read_bytes()
            )
            with self.assertRaises(ValueError):
                export("ahujasid--mcp-for-blender", saved)
            with self.assertRaises(ValueError):
                export("no-such-project", Path(folder) / "other.mp4")
            with self.assertRaisesRegex(ValueError, "outside public"):
                export("ruvnet--ruview", ROOT / "public/unreviewed-motion.mp4")


class CADTests(unittest.TestCase):
    def setUp(self):
        self.root = Path(__file__).parent
        self.recipe = json.loads((self.root / "box-study.json").read_text())

    def test_registered_asset_units_and_projection(self):
        groups = cad.layers(self.root, self.recipe)
        self.assertEqual([len(g) for g in groups], [1, 1, 3])
        points = np.vstack([part.vertices for group in groups for part in group])
        np.testing.assert_allclose(np.ptp(points, axis=0), [0.066, 0.0185, 0.061], atol=1e-6)
        self.assertAlmostEqual(points[:, 1].min(), 0)
        _, anchors = cad.product_scene(self.root, self.recipe)
        self.assertEqual(len(anchors), 91)
        for pose in anchors:
            for x, y in pose:
                self.assertTrue(0 < x < 1440 and 0 < y < 810)
        self.assertEqual(cad.opening(0, 3), [0, 0, 0])
        self.assertEqual(cad.opening(1, 3), [0, 1, 2])

    def test_model_paths_and_groups_are_checked(self):
        for item in [{"file": "../unrelated.step"}, {"registered": "project-illustrations"}]:
            with self.assertRaises(ValueError):
                cad.model_path(self.root, item)
        self.recipe["steps"][0]["parts"] = [2]
        with self.assertRaisesRegex(ValueError, "exactly once"):
            cad.layers(self.root, self.recipe)
        with self.assertRaisesRegex(ValueError, "perpendicular"):
            cad.basis("y", "-y")

    def test_step_and_mesh_imports(self):
        import cadquery as cq
        import trimesh

        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            body = cq.Workplane("XY").box(10, 20, 30)
            part = root / "part.step"
            cq.exporters.export(body, str(part))
            self.assertEqual(len(cad.load(part)), 1)
            assembly = cq.Assembly()
            assembly.add(body, name="first", color=cq.Color(0, 1, 0))
            assembly.add(body, name="second", loc=cq.Location(cq.Vector(0, 0, 32)))
            step = root / "assembly.stp"
            assembly.export(str(step), exportType="STEP")
            pieces = cad.load(step)
            self.assertEqual(len(pieces), 2)
            np.testing.assert_allclose(
                sorted(float(group[0].vertices[:, 2].min()) for group in pieces), [-15, 17]
            )
            for suffix in ("stl", "3mf"):
                path = root / ("test." + suffix)
                trimesh.creation.box(extents=[10, 20, 30]).export(path)
                piece = cad.load(path, rotation=[0, 0, 90], offset=[2, 3, 4])[0][0]
                np.testing.assert_allclose(np.ptp(piece.vertices, axis=0), [20, 10, 30])
                np.testing.assert_allclose(piece.vertices.min(0), [-8, -2, -11])


if __name__ == "__main__":
    unittest.main()
