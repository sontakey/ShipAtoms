import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import clusters from "../data/pillar-clusters.json";
import tracker from "../data/vibe-platforms.json";
import { categories } from "../lib/pillars/content/vibe-manufacturing-platforms";
import config from "../next.config";
import { posts } from "../lib/blog";
import { projects } from "../lib/catalog";
import { repositoryPhoto } from "../lib/cardMedia";
import { pillars } from "../lib/pillars";
import { resources } from "../lib/resources";
import { base, index } from "../lib";
import { digest, mapSections } from "../lib/exports";
import { GET } from "../app/sitemap/[file]/route";

const emoji =
  /[\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u;
const overlap =
  /\b(ppg|photoplethysm\w*|hrv|spo2|pulse oxim\w*|sleep stag\w*|blood pressure|afib|heart rate|bvp|physiology|clinical algorithms?|apple watch|oura|whoop|garmin|fitbit)\b/i;
test("all pillar routes and every mapped cluster are live and unique", async () => {
  assert.equal(pillars.length, 14);
  assert.equal(pillars.filter(p => p.kind === "blog").length, 6);
  assert.deepEqual(new Set(pillars.map(p => p.href)), new Set(Object.keys(clusters)));
  assert.equal(new Set(pillars.map(p => p.keyword.trim().toLowerCase())).size, 14);
  const paths = pillars.flatMap(p => p.paths);
  assert.equal(paths.length, 332);
  assert.equal(new Set(paths).size, paths.length);
  const llms = await digest(false).text();
  for (const section of ["blog", "guides"]) {
    assert.ok(mapSections.includes(section));
    const xml = await GET(new Request(base), {
      params: Promise.resolve({ file: section + ".xml" }),
    }).then(r => r.text());
    for (const p of pillars.filter(p => p.href.startsWith("/" + section + "/"))) {
      const entries = p.kind === "guide"
        ? resources.filter(r => r.section === section && r.slug === p.slug)
        : posts.filter(post => post.href === p.href);
      assert.equal(entries.length, 1, p.href);
      const article = entries[0];
      const body = JSON.stringify("notes" in article ? article.notes : article.blocks);
      assert.ok(pillars.some(other => other !== p && body.includes(other.href)), p.href);
      assert.ok(article.faq.length >= 5 && article.faq.length <= 7, p.href);
      assert.ok(index.has(p.href) && xml.includes("<loc>" + base + p.href + "</loc>"), p.href);
      assert.ok(llms.includes(base + p.href), p.href);
      assert.deepEqual(p.paths, clusters[p.href].map(row => row.href), p.href);
      assert.equal(p.keyFacts.length, 4);
      assert.ok(p.keyFacts.every(pair => pair.every(value => value.trim())));
      assert.equal(new Set(p.diagram.steps).size, p.slug === "vibe-manufacturing-platforms" ? 6 : 4);
      assert.ok(p.diagram.caption && p.heroArt && p.source[1].startsWith("https://"));
      assert.equal(new Set(p.heroProjects).size, 2);
      for (const slug of p.heroProjects) {
        const project = projects.find(item => item.slug === slug);
        assert.ok(project?.url && index.has("/projects/" + slug), slug);
        const photo = repositoryPhoto(project.repo);
        assert.ok(photo && existsSync("public" + photo), slug);
      }
      for (const path of p.paths) {
        assert.ok(index.has(path) && !pillars.some(other => other.href === path), path);
        assert.equal(pillars.find(parent => parent.paths.includes(path)), p);
      }
      for (const rule of [emoji, overlap]) {
        const match = JSON.stringify({ p, article }).match(rule);
        assert.ok(!match, p.href + " contains " + match?.[0]);
      }
    }
  }
  for (const dir of ["lib/pillars", "lib/pillars/content", "components"])
    for (const file of readdirSync(dir)) {
      if (!/\.(tsx?|css)$/.test(file) || (dir === "components" && !file.startsWith("Pillar"))) continue;
      for (const rule of [emoji, overlap])
        assert.doesNotMatch(readFileSync(dir + "/" + file, "utf8"), rule);
    }
});

test("retired guides redirect directly with HTTP 301", async () => {
  const redirects = await config.redirects!();
  for (const [source, destination] of [
    ["/guides/ai-cad-and-3d-printing", "/blog/text-to-cad"],
    ["/guides/esp32-and-embedded-hardware", "/blog/esp32-projects-for-beginners"],
  ]) {
    assert.ok(!index.has(source) && index.has(destination));
    assert.deepEqual(redirects.find(rule => rule.source === source), { source, destination, statusCode: 301 });
  }
});

test("platform tracker covers each category and links each record to a source", () => {
  assert.deepEqual(categories.map(c => c.id), tracker.categories);
  assert.deepEqual(categories.map(c => tracker.platforms.filter(p => p.category === c.id).length),
    [7, 15, 7, 4, 6, 6]);
  assert.equal(tracker.platforms.length, 45);
  assert.equal(new Set(tracker.platforms.map(p => p.slug)).size, 45);
  for (const p of tracker.platforms) {
    assert.match(p.docs_url || p.website || p.repo_url || "", /^https:\/\//);
    assert.ok(p.latest_release && p.verdict && p.maturity && p.model);
    assert.doesNotMatch(JSON.stringify(p), overlap);
    assert.doesNotMatch(JSON.stringify(p), emoji);
  }
});

test("the hardware lessons checklist cites the build reports in every phase", async () => {
  const { checklist, reports, guide } = await import("../lib/pillars/content/vibe-hardware-lessons");
  assert.equal(checklist.length, 7);
  const checks = checklist.flatMap(group => group.items);
  assert.deepEqual(checks.map(item => item.number), Array.from({ length: 38 }, (_, i) => i + 1));
  for (const item of checks) {
    assert.ok(item.refs.length > 0);
    for (const ref of item.refs) assert.match(reports[ref].url, /^https:\/\//);
  }
  assert.equal(new Set(guide.sources.map(([, url]) => url)).size, 18);
  assert.equal(guide.rows.length, 8);
  const path = "/guides/" + guide.slug;
  assert.ok(clusters["/guides/vibe-hardware"].some(row => row.href === path));
  const xml = await GET(new Request(base), {
    params: Promise.resolve({ file: "guides.xml" }),
  }).then(response => response.text());
  assert.ok(xml.includes("<loc>" + base + path + "</loc>"));
});
