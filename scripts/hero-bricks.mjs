// Bake only the outermost samples along each axis. No model decoding at page load.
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
  for (const m of registry.filter((m) => m.assetPath?.includes("/showcase/"))) {
    const result = await page.evaluate(async (slug) => {
      const T = await import("three"),
        { GLTFLoader } =
          await import("/three/examples/jsm/loaders/GLTFLoader.js"),
        { DRACOLoader } =
          await import("/three/examples/jsm/loaders/DRACOLoader.js");
      const draco = new DRACOLoader().setDecoderPath("/draco/");
      const { scene } = await new GLTFLoader()
        .setDRACOLoader(draco)
        .loadAsync("/models/showcase/" + slug + ".glb");
      scene.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(scene, true),
        size = bounds.getSize(new T.Vector3());
      const scale =
        (slug.startsWith("nvidia") ? 44 : slug.startsWith("pollen") ? 52 : 24) /
        Math.max(...size.toArray());
      const center = bounds.getCenter(new T.Vector3()),
        cells = new Map();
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
                2 * Math.max(a.distanceTo(b), a.distanceTo(c), b.distanceTo(c)),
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
      const surface = new Map();
      for (const { xyz, color } of [...cells.values()].sort((a, b) =>
        slug.startsWith("nvidia")
          ? Number(a.axis === 1) - Number(b.axis === 1)
          : a.axis - b.axis,
      ))
        surface.set(xyz.join(), [...xyz, color]);
      return [...surface.values()];
    }, m.slug);
    console.log(m.slug, result.length);
    fs.writeFileSync(
      "public/models/bricks/" + m.slug + ".bin",
      Buffer.from(result.flat()),
    );
  }
} finally {
  await browser.close();
}
