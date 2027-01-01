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
      emit("sitemap/tools.xml.body", "<loc>https://shipatoms.com/tools</loc><loc>https://shipatoms.com/new/feed.xml</loc>");
      emit("new/feed.xml.body", '<rss version="2.0"><channel><item><title>Test build</title></item></channel></rss>');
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
      writeFileSync(
        join(cwd, ".next/routes-manifest.json"),
        JSON.stringify({
          redirects: [{ source: "/legacy" }],
          dynamicRoutes: [],
        }),
      );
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
        '<meta name="description" content="Explore hardware tools for designing and testing circuit boards, checking trace widths and selecting pins for a development board.">' +
        '<meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="ShipAtoms"><meta name="twitter:card" content="summary_large_image">' +
        '<a href="https://example.com/reference">Reference</a>' +
        '<script type="application/ld+json">' +
        JSON.stringify({
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": "https://shipatoms.com/tools#page",
              url: "https://shipatoms.com/tools",
              name: "Tools",
              description: "Tools for circuit boards",
              inLanguage: "en-US",
              isPartOf: { "@id": "https://shipatoms.com/#site" },
              mainEntity: { "@id": "https://shipatoms.com/tools#list" },
            },
            {
              "@type": "ItemList",
              "@id": "https://shipatoms.com/tools#list",
              numberOfItems: 1,
              itemListElement: [
                {
                  "@type": "ListItem",
                  name: "Reference",
                  position: 1,
                  url: "https://example.com/reference",
                },
              ],
            },
          ],
        }) +
        "</script>" +
        '<meta property="og:url" content="https://shipatoms.com/tools">' +
        [
          "og:title",
          "og:description",
          "og:image",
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
      for (const [addition, pattern] of [
        ['<script type="application/ld+json">{"@type":"WebApplication"}</script>', /commercial schema/],
        ['<a href="/legacy">Old</a>', /redirect link/],
        ['<a href="/missing">Lost</a>', /missing target/],
        ['<a rel="nofollow" href="/api/context/example">File</a>', /noindex link/],
        ['<a href="http://shipatoms.com/tools">Tools</a>', /noncanonical host/],
        [
          '<script type="application/ld+json">{"@type":"Product"}</script>',
          /commercial schema/,
        ],
      ]) {
        emit("tools.html", validHtml + addition);
        assert.match(run().stderr, pattern);
      }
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

test("only rendered changes advance the revision", async () => {
  const { fingerprint, revision } = await import("./revisions.mjs");
  const hash = text => fingerprint("<main>" + text + "</main>");
  const before = hash('<p>Board</p>');
  assert.equal(before, hash('<p>Board</p><small data-editorial-dates="">Published <time>2026-12-28</time></small>'));
  const same = hash('<p class="new">Board</p> · Updated <time>2026-12-30</time>');
  assert.equal(revision(before, same, "2026-12-29", "2026-12-31"), "2026-12-29");
  assert.equal(revision(before, hash("Chip"), "2026-12-29", "2026-12-31"), "2026-12-31");
  assert.equal(hash('Board<aside class="subscribe">Offline</aside>'),
    hash('Board<aside class="subscribe dispatch" data-source="content">Live</aside>'));
  assert.notEqual(hash('<a href="/a">A</a>'), hash('<a href="/b">A</a>'));
});

import { hasEscapedNewline } from "./rendered-text.mjs";

test("reject escaped newlines in rendered text, including the installer rail", () => {
  assert.ok(hasEscapedNewline('<section id="installers">\\n <!-- -->All vendors</section>'));
  assert.ok(hasEscapedNewline("<p>First&#92;nSecond</p>"));
  assert.equal(
    hasEscapedNewline(
      '<div title="\\n">\n<script>"\\n"</script><pre><span>\\n</span></pre><code>\\n</code></div>',
    ),
    false,
  );
});
