// Run with node --import tsx scripts/hero-bricks.mjs. Keep the hero free of GLB decoders.
import { devices } from "../lib/construction.ts";
import { stand } from "../app/lessons/microduck/motion.ts";
import { chromium } from "playwright";

import fs from "node:fs";
import registry from "../data/3d-models-registry.json" with { type: "json" };
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();

  await page.route("**/*", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === "/")
      return r.fulfill({
        contentType: "text/html",
        body:
          '<script type="importmap">' +
          JSON.stringify({
            imports: { three: "/three/build/three.module.js" },
          }) +
          "</script>",
      });
    if (!/^\/(three|models|draco)\//.test(path)) return r.abort();
    return r.fulfill({
      path: (path.startsWith("/three/") ? "node_modules" : "public") + path,
    });
  });
  await page.goto("http://localhost/");
  for (const m of registry.filter((m) =>
    devices.some(([slug]) => slug === m.slug),
  )) {
    const result = await page.evaluate(
      async ({ slug, url, stand }) => {
        const T = await import("three"),
          { GLTFLoader } =
            await import("/three/examples/jsm/loaders/GLTFLoader.js"),
          { DRACOLoader } =
            await import("/three/examples/jsm/loaders/DRACOLoader.js");
        const draco = new DRACOLoader().setDecoderPath("/draco/");
        const gltf = await new GLTFLoader()
          .setDRACOLoader(draco)
          .loadAsync(url);
        const duck = slug === "pollen-robotics-microduck";
        let scene = gltf.scene;
        if (duck) {
          // Pollen Robotics simulator transforms, Apache-2.0. As in app/microduck/model.ts,
          // the GLB is a parts library, not a posed scene.
          const shapes = new Map();
          scene.traverse((o) => {
            if (o.isMesh) shapes.set(o.userData.meshFile || o.name, o.geometry);
          });
          const { bodies } = await (
            await fetch("/models/microduck/kinematics.json")
          ).json();
          const groups = new Map(bodies.map((b) => [b.name, new T.Group()]));
          scene = new T.Group();
          scene.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, "YXZ");
          function place(o, { pos, quat: [w, x, y, z] }) {
            o.position.set(...pos);
            o.quaternion.set(x, y, z, w);
          }
          for (const b of bodies) {
            const group = groups.get(b.name);
            place(group, b);
            if (b.joint)
              group.rotateOnAxis(
                new T.Vector3(...b.joint.axis).normalize(),
                T.MathUtils.clamp(stand[b.joint.name], ...b.joint.range),
              );
            (b.parent ? groups.get(b.parent) : scene).add(group);
            for (const g of b.geoms) {
              if (!g.mesh) continue;
              if (!shapes.has(g.mesh)) throw Error(g.mesh);
              const part = new T.Mesh(shapes.get(g.mesh));
              place(part, g);
              part.name = g.mesh;
              group.add(part);
            }
          }
        }
        scene.updateMatrixWorld(true);
        const bounds = new T.Box3().setFromObject(scene, true),
          size = bounds.getSize(new T.Vector3());
        const scale =
          (duck
            ? 52
            : slug.startsWith("nvidia")
              ? 44
              : slug.startsWith("pollen")
                ? 46
                : 28) / Math.max(...size.toArray());
        const center = bounds.getCenter(new T.Vector3());
        const { MeshoptSimplifier: opt } =
          await import("/three/examples/jsm/libs/meshopt_simplifier.module.js");
        const { RoundedBoxGeometry } =
          await import("/three/examples/jsm/geometries/RoundedBoxGeometry.js");
        const { mergeVertices, toCreasedNormals } =
          await import("/three/examples/jsm/utils/BufferGeometryUtils.js");
        await opt.ready;
        const reach = slug.endsWith("mini"),
          jet = slug.startsWith("nvidia"),
          stack = slug.startsWith("m5");
        const output = [];
        scene.traverse((o) => {
          if (!o.isMesh) return;
          const n = o.material.name,
            name = o.name;
          let color = 0;
          if (stack)
            color = {
              M5White: 0,
              M5UsbDark: 1,
              M5TealBar: 2,
              M5PortRed: 3,
              StackChanFace: 4,
              M5ServoBlack: 1,
              M5DarkCharcoal: 7,
            }[n];
          if (duck)
            color = /jaw|mouth|bottom_head|ankle_|foot_/.test(name)
              ? 3
              : /sole|noenoeil/.test(name)
                ? 6
                : /shell|upper_leg_|trunk_base/.test(name)
                  ? 0
                  : /face_part/.test(name)
                    ? 2
                    : /neck|leg\.|plate|motion/.test(name)
                      ? 7
                      : 1;
          if (reach) {
            // Exterior shell and optical assembly of the desktop visualization.
            if (
              !/^Shell|^Metal.Black|^Glass_Eyes/.test(n) &&
              !/^Cylinder0(3|4)/.test(name) &&
              o.geometry.attributes.position.count > 20000
            )
              return;
            color = n.startsWith("Shell.Black")
              ? 1
              : n === "Glass_Eyes"
                ? 10
                : n.startsWith("Shell")
                  ? 0
                  : n === "Metal.Black"
                    ? 7
                    : o.material.color.r > 0.5
                      ? 0
                      : 1;
          }
          if (jet) {
            color =
              {
                "Material.006": 0,
                "Material.010": 6,
                "Material.011": 6,
                "Material.004": 5,
                "Material.014": 3,
              }[n] ?? 1;
            if (name.startsWith("my_model7525")) color = 5;
            if (name === "my_model5457") color = 11;
            if (name === "my_model5462") color = 2;
          }
          const source = o.geometry;
          const xyz = new Float32Array(source.attributes.position.count * 3);
          const v = new T.Vector3();
          for (let i = 0; i < xyz.length / 3; i++) {
            o.getVertexPosition(i, v)
              .applyMatrix4(o.matrixWorld)
              .sub(center)
              .multiplyScalar(scale);
            // Pose each wire about its measured socket, retaining the stem length.
            if (reach && /^Cylinder03[67]$/.test(name)) {
              const sign = Math.sign(v.x),
                pivot = new T.Vector3(sign * 6.45, 4.7, -4);
              v.sub(pivot)
                .applyAxisAngle(new T.Vector3(0, 0, 1), -sign * 0.36)
                .add(pivot);
            }
            v.toArray(xyz, i * 3);
          }
          let g = new T.BufferGeometry();
          g.setAttribute("position", new T.BufferAttribute(xyz, 3));
          if (source.index) g.setIndex(source.index);
          g.computeBoundingBox();
          const extent = g.boundingBox.getSize(new T.Vector3()),
            mid = g.boundingBox.getCenter(new T.Vector3());
          // Omit sub-pixel fasteners, internal electronics and the fine cable braid.
          if (extent.length() < 0.68 || (jet && name.startsWith("Retopo_")))
            return;
          if (
            reach &&
            !/^Shell|^Glass_Eyes|^Metal.Black/.test(n) &&
            mid.y < -4 &&
            extent.length() < 9
          )
            return;
          if (stack && name.startsWith("Cube")) {
            const r = Math.min(1.04, Math.min(...extent.toArray()) * 0.38);
            g = new RoundedBoxGeometry(...extent.toArray(), 4, r).translate(
              ...mid.toArray(),
            );
          }
          g.deleteAttribute("normal");
          g.deleteAttribute("uv");
          g = mergeVertices(g, 0.0002);
          const indices = g.index.array;
          if (indices.length > 1200) {
            const [reduced] = opt.simplify(
              indices,
              g.attributes.position.array,
              3,
              Math.floor((indices.length * 0.09) / 3) * 3,
              0.0045,
            );
            g.setIndex(new T.BufferAttribute(reduced, 1));
          }
          g = toCreasedNormals(g, Math.PI / 4);
          const { position: p, normal: q } = g.attributes;
          for (let i = 0; i < p.count; i++) {
            for (let j = 0; j < 3; j++) {
              const x = Math.round(p.getComponent(i, j) * 1000);
              output.push(x & 255, (x >> 8) & 255);
            }
            for (let j = 0; j < 3; j++)
              output.push(Math.round(q.getComponent(i, j) * 127) & 255);
            output.push(color);
          }
        });
        draco.dispose();
        // Bake a short-range ambient term in model space. Use the same triangle
        // surface for every direction, including the underside and recessed ports.
        const res = 120,
          volume = new Uint8Array(res ** 3);
        const factor = 100 / Math.max(...size.toArray()) / scale;
        const indexAt = (x, y, z) =>
          Math.round(60 + x) +
          res * (Math.round(60 + y) + res * Math.round(60 + z));
        const verts = [];
        const record = new Uint8Array(output);
        const data = new DataView(record.buffer);
        for (let i = 0; i < record.length; i += 10)
          for (let j = 0; j < 3; j++)
            verts.push((data.getInt16(i + j * 2, true) * factor) / 1000);
        for (let i = 0; i < verts.length; i += 9) {
          const x = verts[i],
            y = verts[i + 1],
            z = verts[i + 2];
          const a = verts[i + 3] - x,
            b = verts[i + 4] - y,
            c = verts[i + 5] - z;
          const d = verts[i + 6] - x,
            e = verts[i + 7] - y,
            f = verts[i + 8] - z;
          const n = Math.max(
            1,
            Math.ceil(1.5 * Math.max(Math.hypot(a, b, c), Math.hypot(d, e, f))),
          );
          for (let j = 0; j <= n; j++)
            for (let k = 0; k <= n - j; k++)
              volume[
                indexAt(
                  x + (a * j + d * k) / n,
                  y + (b * j + e * k) / n,
                  z + (c * j + f * k) / n,
                )
              ] = 1;
        }
        const rays = Array.from({ length: 36 }, (_, i) => {
          const a = i * 2.39996,
            y = (i + 0.5) / 18 - 1,
            r = Math.sqrt(1 - y * y);
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        });
        const shaded = new Uint8Array((record.length / 10) * 11);
        for (let i = 0; i < record.length / 10; i++) {
          const origin = i * 10;
          shaded.set(record.subarray(origin, origin + 10), i * 11);
          const nx = data.getInt8(origin + 6) / 127,
            ny = data.getInt8(origin + 7) / 127,
            nz = data.getInt8(origin + 8) / 127;
          const x = verts[i * 3] + nx * 1.3,
            y = verts[i * 3 + 1] + ny * 1.3,
            z = verts[i * 3 + 2] + nz * 1.3;
          let occlusion = 0;
          for (const [a, b, c] of rays) {
            const dot = nx * a + ny * b + nz * c;
            if (dot <= 0) continue;
            for (let t = 1; t <= 9; t++) {
              if (volume[indexAt(x + a * t, y + b * t, z + c * t)]) {
                occlusion += dot * (1 - t / 10);
                break;
              }
            }
          }
          shaded[i * 11 + 10] = Math.round(
            255 * Math.max(0.45, 1 - occlusion * 0.082),
          );
        }
        const bytes = shaded;

        const stream = new Blob([bytes])
          .stream()
          .pipeThrough(new CompressionStream("gzip"));
        const packed = new Uint8Array(await new Response(stream).arrayBuffer());
        let encoded = "";
        for (let i = 0; i < packed.length; i += 16384)
          encoded += String.fromCharCode(...packed.subarray(i, i + 16384));
        return { data: btoa(encoded), triangles: bytes.length / 33 };
      },
      { slug: m.slug, url: m.assetPath.slice(6), stand },
    );
    const bytes = Buffer.from(result.data, "base64");
    console.log(m.slug, result.triangles, bytes.length);
    fs.writeFileSync("public/models/bricks/" + m.slug + ".bin", bytes);
  }
} finally {
  await browser.close();
}
