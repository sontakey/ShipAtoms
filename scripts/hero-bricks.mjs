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
        const center = bounds.getCenter(new T.Vector3()),
          cells = new Map(),
          skin = new Map(),
          base = new Set(),
          stems = new Map();
        scene.traverse((o) => {
          if (!o.isMesh) return;
          const mat = o.material,
            n = mat.name;
          let color =
            {
              M5White: 0,
              M5PortRed: 3,
              M5TealBar: 2,
              StackChanFace: 4,
              Porcelain: 0,
              Glass: 0,
              LCD: 5,
              Home: 3,
            }[n] ??
            (mat.color.r > 0.45
              ? mat.color.b < 0.35
                ? 6
                : 0
              : mat.color.r > 0.04
                ? 7
                : 1);
          if (duck)
            color = /mouth|jaw|bottom_head_shell|foot_|ankle_/.test(o.name)
              ? 3
              : /noenoeil|sole/.test(o.name)
                ? 6
                : /shell|upper_leg_|trunk_base/.test(o.name)
                  ? 0
                  : /face_part|neck|leg\./.test(o.name)
                    ? 7
                    : 1;
          if (duck && o.name === "face_part.stl") color = 2;
          const g = o.geometry,
            p = g.attributes.position,
            vs = Array.from({ length: p.count }, (_, i) =>
              o
                .getVertexPosition(i, new T.Vector3())
                .applyMatrix4(o.matrixWorld)
                .sub(center)
                .multiplyScalar(scale),
            );
          // Separate the rotor and heat sink even though both use the same dark material.
          if (slug.startsWith("nvidia") && n === "Material") {
            const box = new T.Box3().setFromPoints(vs);
            if (box.max.y > 6 && box.min.y > 3) color = 7;
          }
          const v = (i) => vs[g.index ? g.index.getX(i) : i];
          for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
            const a = v(i),
              b = v(i + 1),
              c = v(i + 2),
              steps =
                Math.ceil(
                  2 *
                    Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)),
                ) || 1;
            for (let j = 0; j <= steps; j++)
              for (let k = 0; k <= steps - j; k++) {
                const point = a
                  .clone()
                  .multiplyScalar(1 - (j + k) / steps)
                  .addScaledVector(b, j / steps)
                  .addScaledVector(c, k / steps)
                  .toArray();
                const xyz = point.map(Math.round);
                // At the turntable edge a shell and the dark base share cells.
                // Keep the sampled base material on its upper surface.
                if (slug.startsWith("m5stack") && xyz[1] < -9 && color === 7)
                  base.add(xyz.join());
                // The neutral antenna wires are thinner than the grid. Accumulate
                // each wire's center instead of rendering both sides of a grid line.
                if (slug.endsWith("reachy-mini") && point[1] > 11) {
                  const key = xyz[1] * 10 + Math.sign(point[0]);
                  const sum = stems.get(key) ?? new T.Vector4(0, 0, 0, 0);
                  sum.add(new T.Vector4(...point, 1));
                  stems.set(key, sum);
                  continue;
                }
                skin.set(xyz.join(), [...xyz, color]);
                for (let axis = 0; axis < 3; axis++)
                  for (const sign of [-1, 1]) {
                    const id = [
                      axis,
                      sign,
                      xyz[(axis + 1) % 3],
                      xyz[(axis + 2) % 3],
                    ].join();
                    const depth = point[axis] * sign;
                    if (!cells.has(id) || cells.get(id).depth < depth)
                      cells.set(id, { xyz, color, depth, axis });
                  }
              }
          }
        });
        draco.dispose();
        const surface = skin;
        for (const { xyz, color } of [...cells.values()].sort((a, b) =>
          slug.startsWith("nvidia")
            ? Number(a.axis === 1) - Number(b.axis === 1)
            : a.axis - b.axis,
        ))
          surface.set(xyz.join(), [...xyz, color]);
        for (const key of base) surface.get(key)[3] = 7;
        for (const sum of stems.values()) {
          const xyz = sum
            .divideScalar(sum.w)
            .toArray()
            .slice(0, 3)
            .map(Math.round);
          surface.set(xyz.join(), [...xyz, 7]);
        }
        // Six planar projections alone miss recessed walls between the head and
        // turntable. Retain every triangle sample adjacent to exterior air.
        const outside = new Set(),
          queue = [[-29, -29, -29]],
          exposed = new Map();
        for (let i = 0; i < queue.length; i++) {
          const p = queue[i];
          for (let axis = 0; axis < 3; axis++)
            for (const sign of [-1, 1]) {
              const q = p.slice();
              q[axis] += sign;
              if (Math.abs(q[axis]) > 29) continue;
              const id = q.join();
              if (surface.has(id)) exposed.set(id, surface.get(id));
              else if (!outside.has(id)) {
                outside.add(id);
                queue.push(q);
              }
            }
        }
        // Greedily tile adjacent cells of one material. Never bridge an air gap.
        const bricks = [];
        for (const [x, y, z, color] of [...exposed.values()].sort(
          (a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0],
        )) {
          if (!exposed.has([x, y, z].join())) continue;
          const fits = (w, h, d) => {
            for (let a = 0; a < w; a++)
              for (let b = 0; b < h; b++)
                for (let c = 0; c < d; c++)
                  if (exposed.get([x + a, y + b, z + c].join())?.[3] !== color)
                    return false;
            return true;
          };
          let w = 1,
            h = 1,
            d = 1;
          if (color !== 4) {
            while (w < 3 && fits(w + 1, h, d)) w++;
            while (h < 2 && fits(w, h + 1, d)) h++;
            while (d < 3 && fits(w, h, d + 1)) d++;
          }
          for (let a = 0; a < w; a++)
            for (let b = 0; b < h; b++)
              for (let c = 0; c < d; c++)
                exposed.delete([x + a, y + b, z + c].join());
          bricks.push([x, y, z, color, w, h, d]);
        }
        return bricks;
      },
      { slug: m.slug, url: m.assetPath.slice(6), stand },
    );
    console.log(m.slug, result.length);
    fs.writeFileSync(
      "public/models/bricks/" + m.slug + ".bin",
      Buffer.from(result.flat()),
    );
  }
} finally {
  await browser.close();
}
