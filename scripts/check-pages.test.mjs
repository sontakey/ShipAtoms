import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("./check-pages.mjs", import.meta.url));
for (const adapter of [false, true]) {
  test(
    "page checks with " + (adapter ? "adapter" : "standard") + " output",
    (t) => {
      const cwd = mkdtempSync(join(tmpdir(), "shipatoms-pages-"));
      t.after(() => rmSync(cwd, { recursive: true, force: true }));
      mkdirSync(join(cwd, "data"));
      writeFileSync(
        join(cwd, "data/card-media.json"),
        JSON.stringify({
          projects: {},
          logos: {},
          repositoryPreviews: ["example--demo"],
          devices: {},
          daily: {},
        }),
      );
      mkdirSync(join(cwd, "public/projects"), { recursive: true });
      writeFileSync(join(cwd, "public/projects/example--demo.webp"), "fixture");
      function emit(file, text) {
        const kind = file.endsWith(".html") ? "APP_PAGE" : "APP_ROUTE";
        const dir = adapter ? `route-cache/${kind}/hash/$` : "app";
        const path = join(cwd, ".next/server", dir, file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, text);
      }
      const run = () =>
        spawnSync(process.execPath, [checker], { cwd, encoding: "utf8" });
      emit(
        "sitemap.xml.body",
        "<loc>https://shipatoms.com/sitemap/tools.xml</loc>",
      );
      emit("sitemap/tools.xml.body", "<loc>https://shipatoms.com/tools</loc>");
      emit("_not-found.html", "<title>Page not found</title>");
      const routes = { "/tools": { routeType: "page", srcRoute: "/tools" } };
      const appRoutes = join(cwd, ".next/app-path-routes-manifest.json");
      writeFileSync(appRoutes, JSON.stringify({ "/tools/page": "/tools" }));
      const manifest = () =>
        writeFileSync(
          join(cwd, ".next/prerender-manifest.json"),
          JSON.stringify({ routes }),
        );
      manifest();
      const sitemap = "Sitemap: https://shipatoms.com/sitemap.xml";
      emit("robots.txt.body", sitemap + "\nDisallow: /tools");
      const link = "[Tools](https://shipatoms.com/tools)";
      emit("llms.txt.body", "- [Other](https://shipatoms.com/tools/other)");
      emit("llms-full.txt.body", "");
      assert.match(run().stderr, /robots.txt blocks/);
      emit("robots.txt.body", sitemap);
      assert.match(run().stderr, /llms.txt missing/);
      emit("llms.txt.body", "- " + link);
      assert.match(run().stderr, /llms-full.txt missing/);
      emit("llms-full.txt.body", "### " + link);
      assert.match(run().stderr, /Missing prerender.*tools\.html/);
      const validHtml =
        "<title>Tools | ShipAtoms</title>" +
        '<meta name="description" content="Explore hardware tools for designing and testing circuit boards.">' +
        '<meta property="og:url" content="https://shipatoms.com/tools">' +
        [
          "og:title",
          "og:description",
          "og:image",
          "twitter:card",
          "twitter:title",
          "twitter:description",
          "twitter:image",
        ]
          .map((key) => `<meta name="${key}" content="test">`)
          .join("") +
        '<link rel="canonical" href="https://shipatoms.com/tools"><nav aria-label="Breadcrumb"></nav><h1 class="page-hero">Tools</h1>';
      emit("tools.html", validHtml.replace("twitter:image", "missing"));
      assert.match(run().stderr, /missing twitter:image/);
      emit("tools.html", validHtml.replace("Tools | ShipAtoms", "Tools"));
      assert.match(run().stderr, /tools title: Tools/);
      emit("tools.html", validHtml.replace("Breadcrumb", "Custom"));
      assert.match(run().stderr, /shared Breadcrumb/);
      emit("tools.html", validHtml);
      const valid = run();
      assert.equal(valid.status, 0, valid.stderr);
      writeFileSync(appRoutes, JSON.stringify({ "/live/page": "/live" }));
      assert.match(run().stderr, /live needs prerenders/);
      writeFileSync(appRoutes, JSON.stringify({ "/tools/page": "/tools" }));
      emit(
        "tools.html",
        '<a class="resource-link" href="/products/example">Example</a><h1>Tools</h1>',
      );
      assert.match(run().stderr, /missing card photo/);
      emit(
        "tools.html",
        '<article><a class="spotName" href="/projects/example--demo">Demo</a></article><h1>Tools</h1>',
      );
      assert.match(run().stderr, /missing thumbnail/);
      routes["/extra"] = { routeType: "page" };
      manifest();
      assert.match(run().stderr, /extra needs sitemap coverage/);
    },
  );
}
