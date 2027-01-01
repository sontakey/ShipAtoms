import { searchDescription, searchTitle } from "../lib/seo.ts";
import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import sharp from "sharp";
const base = process.env.BASE || "http://127.0.0.1:3328";
const site = "https://shipatoms.com";
const dir = process.env.BLOG_SHOTS || "verification/blog/";
const json = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const meta = json("lib/blog/meta.json");
assert.equal(meta.length, 18);
assert.equal(new Set(meta.map((p) => p.slug)).size, meta.length);
fs.mkdirSync(dir, { recursive: true });
const directory = json("lib/blog/entities.json");
const additions = Object.keys(directory.posts);
assert.equal(additions.length, 5);
for (const slug of additions) assert.ok(meta.some((p) => p.slug === slug));
const result = {
  pages: [],
  metrics: [],
  errors: [],
  events: [],
  violations: [],
  screens: [],
};
const get = async (path) => {
  const response = await fetch(base + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  return response.text();
};
const [feed, map, html, index, full, search] = await Promise.all(
  [
    "/blog/rss.xml",
    "/sitemap/blog.xml",
    "/sitemap-html",
    "/llms.txt",
    "/llms-full.txt",
    "/api/search",
  ].map(get),
);
for (const data of [feed, map, html, index, full, search])
  assert.doesNotMatch(
    data,
    /growth-plan-3-months|blog-keyword-map|\/Users\/anton|\.cache\/blog/,
  );
assert.deepEqual(
  JSON.parse(await get("/blog/downloads/article-entities.json")),
  directory,
);
// Check rendered citations, including worked examples outside the registry.
for (const slug of additions) {
  const article = await get("/blog/" + slug);
  const projects = new Set(
    Array.from(
      article.matchAll(/href="(\/projects\/[a-z0-9._-]+)"/gi),
      (match) => match[1],
    ),
  );
  assert.ok(projects.size, slug);
  for (const path of projects) {
    const project = await get(path);
    assert.ok(
      project.includes('href="/blog/' + slug + '"'),
      path + " should link back to " + slug,
    );
  }
}
const snapshot = JSON.parse(
  await get("/blog/downloads/catalog-2026-12-25.json"),
);
const ids = new Set(snapshot.repositories);
assert.equal(ids.size, 357);
assert.equal(new Set(snapshot.designTools).size, 46);
assert.ok(snapshot.designTools.every((id) => ids.has(id)));
const formats = { step: 0, stl: 0, both: 0 };
for (const [id, record] of Object.entries(snapshot.evidence)) {
  assert.ok(ids.has(id) && record.commit && record.license);
  const step = record.files.some((f) => /\.ste?p$/i.test(f));
  const stl = record.files.some((f) => /\.stl$/i.test(f));
  assert.ok(step || stl);
  formats[step && stl ? "both" : step ? "step" : "stl"]++;
}
assert.deepEqual(formats, { step: 3, stl: 5, both: 5 });
const stats = JSON.parse(await get("/blog/downloads/catalog-stats.json"));
const repos = json("data/projects.json"),
  evidence = json("data/evidence.json");
const sites = json("data/sites.json");
for (const item of Object.values(directory.entities)) {
  if (item.siteSlug) assert.ok(sites.some(([slug]) => slug === item.siteSlug));
  if (item.projectSlug)
    assert.equal(
      repos.find((r) => r.slug === item.projectSlug)?.url.toLowerCase(),
      item.repositoryUrl.toLowerCase(),
      item.name,
    );
}
assert.equal(stats.stats[0].value, repos.length);
assert.equal(
  stats.stats
    .filter((s) => s.metric === "license")
    .reduce((n, x) => n + x.value, 0),
  repos.length,
);
assert.equal(
  stats.stats.find((s) => s.metric === "evidence").value,
  Object.keys(evidence).length,
);
assert.equal(
  (await get("/blog/downloads/catalog-stats.csv")).split("\r\n").length,
  stats.stats.length + 1,
);
for (const f of ["pre-order.md", "enclosure-fit.md"])
  assert.ok((await get("/blog/downloads/" + f)).includes("- [ ]"));
for (const p of meta) {
  const href = "/blog/" + p.slug;
  for (const collection of [feed, map, html, index, full, search])
    assert.ok(collection.includes(href), href);
  const md = await get("/blog/markdown/" + p.slug + ".md");
  assert.ok(full.includes(md.trim()));
  assert.ok(md.startsWith("# " + p.title));
  assert.doesNotMatch(md, /\]\(@/);
  assert.match(md, /\| --- \|/);
  assert.ok(p.title.length >= 48 && p.title.length <= 63, p.title);
  assert.ok(
    p.description.length >= 138 && p.description.length <= 162,
    p.description,
  );
  const art = await sharp("public" + href + ".webp").metadata();
  assert.equal(art.width, 1200);
  assert.equal(art.height, 630);
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--disable-background-networking"],
});
async function run(width, theme) {
  const page = await browser.newPage({
    viewport: { width, height: width <= 390 ? 844 : 960 },
    isMobile: width <= 390,
    hasTouch: width <= 390,
    deviceScaleFactor: 1,
  });
  page.setDefaultTimeout(8000);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(base + "/")
      ? r.continue()
      : r.abort(),
  );
  await page.addInitScript(
    (t) => localStorage.setItem("shipatoms-theme-v2", t),
    theme,
  );
  page.on("pageerror", (e) => result.errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) result.errors.push(r.url());
  });
  const links = await page.evaluate(
    (text) =>
      [
        ...new DOMParser()
          .parseFromString(text, "application/xml")
          .querySelectorAll("item link"),
      ].map((x) => x.textContent),
    feed,
  );
  assert.deepEqual(
    links,
    meta.map((p) => site + "/blog/" + p.slug),
  );
  for (const p of [{ id: "index" }, ...meta]) {
    const path = p.slug ? "/blog/" + p.slug : "/blog";
    await page.goto(base + path);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    const metrics = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      theme: document.documentElement.dataset.theme || "light",
      title: document.title,
      description: document.querySelector('meta[name="description"]').content,
      hero: document.querySelector('meta[property="og:image"]').content,
      h1: document.querySelector("h1").textContent,
      answer: document
        .querySelector(".journal-lead p")
        ?.textContent.trim()
        .split(/\s+/).length,
      words: document
        .querySelector(".journal-copy")
        ?.innerText.trim()
        .split(/\s+/).length,
      tables: document.querySelectorAll("article table").length,
      links: document.querySelectorAll('article a[href^="/"]').length,
      refs: document.querySelectorAll('article a[href^="https:"]').length,
      missingIds: document.querySelectorAll(".journal h2:not([id])").length,
      graph: JSON.parse(
        document.querySelector('script[type="application/ld+json"]')
          .textContent,
      )["@graph"],
    }));
    if (width === 1440) {
      const lead = page
        .locator(p.slug ? ".journal-lead" : ".featured .journal-card")
        .first();
      const image = await lead.locator(":scope > .scene").boundingBox();
      const text = await lead.locator("div").first().boundingBox();
      assert.ok(
        image.x >= text.x + text.width - 1 && image.y < text.y + text.height,
        path,
      );
    }
    const { graph, ...row } = metrics;
    result.pages.push({ path, width, theme, overflow: row.width - width });
    assert.equal(row.width, width, path);
    assert.equal(row.theme, theme);
    assert.equal(row.missingIds, 0);
    if (p.slug) {
      const article = graph.find((o) => o["@type"] === "BlogPosting"),
        faq = graph.find((o) => o["@type"] === "FAQPage");
      assert.ok(graph.some((o) => o["@type"] === "BreadcrumbList"));
      for (const field of [
        "headline",
        "description",
        "image",
        "datePublished",
        "dateModified",
        "author",
        "publisher",
      ])
        assert.ok(article[field]);
      assert.equal(article.headline, row.h1);
      assert.equal(article.datePublished, p.published ?? "2026-12-26");
      assert.equal(row.title, searchTitle(path, p.title));
      assert.equal(
        await page.locator('link[rel="canonical"]').getAttribute("href"),
        site + path,
      );
      assert.equal(row.description, searchDescription(path, p.description));
      assert.ok(row.hero.startsWith(site + "/scenes/") && row.hero === article.image);
      assert.ok(faq.mainEntity.length >= 3 && faq.mainEntity.length <= 6);
      assert.ok(
        row.answer >= 40 && row.answer <= 60 && row.tables && row.refs >= 3,
        JSON.stringify(row),
      );
      assert.ok(await page.locator(".journal-photo img").count());
      for (const q of faq.mainEntity) {
        const visible = page
          .locator("#faq-section")
          .getByRole("heading", { name: q.name, exact: true });
        assert.equal(
          await visible.locator("..").locator("p").textContent(),
          q.acceptedAnswer.text,
        );
      }
      if (additions.includes(p.slug)) {
        assert.ok(row.words >= 1200 && row.words <= 1800, path);
        const roles = directory.posts[p.slug];
        assert.equal(
          await page.locator(".journal-sources dt").count(),
          Object.keys(roles).length,
        );
        for (const [id, role] of Object.entries(roles)) {
          const entry = page.locator("#entity-" + id);
          assert.equal(
            await entry.locator("dt a").getAttribute("href"),
            directory.entities[id].officialUrl,
          );
          assert.ok((await entry.textContent()).includes(role));
        }
        const overflow = await page
          .locator(
            "article .tablewrap, .journal-sources, article picture, .journal-photo",
          )
          .evaluateAll((items) =>
            items
              .filter((e) => e.scrollWidth > e.clientWidth + 1)
              .map((e) => e.className),
          );
        assert.deepEqual(overflow, [], path);
      }
      if (width === 1440 && theme === "dark")
        result.metrics.push({ path, ...row, faqs: faq.mainEntity.length });
    }
    const shot = async (name) => {
      const file = name + "-" + width + "-" + theme + ".png";
      await page.screenshot({ path: dir + file, animations: "disabled" });
      result.screens.push(file);
    };
    if (
      additions.includes(p.slug) ||
      ["index", "benchmarks", "idea", "first", "order", "shell", "agent"].includes(p.id)
    ) {
      await shot(p.id);
      if (width === 1440 || p.id === "idea" || additions.includes(p.slug)) {
        await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
        const violations = await page.evaluate(async () =>
          (
            await axe.run(document, {
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
              },
            })
          ).violations.map((v) => [
            v.id,
            v.nodes.map((n) => [n.target, n.failureSummary]).slice(0, 2),
          ]),
        );
        if (violations.length)
          result.violations.push({ path, width, theme, violations });
      }
    }
    // Inspect the local GA queue only. Cancel link navigation before dispatch.
    if (
      width === 1440 &&
      theme === "dark" &&
      ["first", "idea"].includes(p.id)
    ) {
      const recorded = await page.evaluate(() => {
        window.dataLayer = [];
        window.gtag = (...args) => window.dataLayer.push(args);
        const before = window.dataLayer.length;
        for (const css of [
          ".journal-copy > .btn",
          ".journal-download [data-blog-event]",
          'article a[href^="https://github.com/"]',
        ]) {
          const target = document.querySelector(css);
          target.addEventListener("click", (e) => e.preventDefault(), {
            once: true,
          });
          target.click();
        }
        return window.dataLayer
          .slice(before)
          .map((a) => [a[1], a[2]?.page_path]);
      });
      assert.deepEqual(recorded, [
        ["blog_cta_click", path],
        ["file_download", path],
        [p.id === "first" ? "catalog_download" : "checklist_download", path],
        ["outbound_click",path],
        ["repo_click",path],
        ["outbound_repo_click", path],
      ]);
      result.events.push(...recorded);
    }
    if (additions.includes(p.slug)) {
      for (const [name, selector] of [
        ["table", ".tablewrap"],
        ["sources", "#tools-and-sources"],
      ]) {
        await page
          .locator(selector)
          .first()
          .evaluate((e) =>
            e.scrollIntoView({ block: "start", behavior: "instant" }),
          );
        await shot(p.id + "-" + name);
      }
    }
    if (p.id === "idea" || p.id === "order") {
      const el = page
        .locator(
          p.id === "idea" ? ".journal-copy .tablewrap" : ".journal-photo",
        )
        .first();
      await el.evaluate((e) =>
        e.scrollIntoView({ block: "center", behavior: "instant" }),
      );
      await shot(p.id + "-detail");
    }
    if (!p.slug) {
      for (const t of ["Board", "Body", "Fab", "All"]) {
        await page.getByRole("button", { name: t, exact: true }).last().click();
        assert.deepEqual(
          await page
            .locator(".journal-card")
            .evaluateAll((list) => list.map((a) => a.pathname)),
          meta
            .filter((x) => x.topic === t || t === "All")
            .map((x) => "/blog/" + x.slug),
        );
      }
      await page.keyboard.press("Control+k");
      await page.locator("dialog input").fill(meta[0].title);
      await page
        .locator('dialog a[href="/blog/' + meta[0].slug + '"]')
        .waitFor();
      await page.keyboard.press("Escape");
    }
  }
  await page.close();
}
try {
  for (const theme of ["dark", "light"])
    await Promise.all([run(375, theme), run(390, theme), run(1440, theme)]);
} finally {
  await browser.close();
  fs.writeFileSync(dir + "checks.json", JSON.stringify(result, null, 2));
  console.log(
    result.pages.length,
    "layouts",
    result.screens.length,
    "screenshots",
    result.errors,
    result.violations.length,
    "axe findings",
  );
}
assert.deepEqual(result.errors, []);
assert.deepEqual(result.violations, []);
