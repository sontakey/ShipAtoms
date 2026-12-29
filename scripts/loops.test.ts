import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { POST } from "../app/api/mcp/route";
import { GET as badge } from "../app/badge/top/[project]/route";
import { index } from "../lib";
import { context, tools } from "../lib/hacker";
import { packProjects, projectContext, projectSource } from "../lib/buildPacks";
import products from "../data/products.json";
import { cleanQuery, callLog } from "../lib/mcp-log.mjs";
import { summarize } from "./mcp-stats.mjs";
import { startFlash } from "../lib/flash-attempt";
import { projects, appPath } from "../lib/flash";
import weeks from "../data/top/weeks.json";
import { award, edition } from "../lib/top";
import { monday, rank } from "./top-weekly.mjs";
import { score } from "./category-score.mjs";
import guides from "../data/project-setup.json";
import { profiles } from "../lib/profiles";

function checkSource(row: {
  sourceUrl: string;
  sourceDate: string;
  citationUrl: string;
}) {
  const url = new URL(row.sourceUrl);
  assert.equal(url.origin, "https://shipatoms.com");
  assert.ok(index.has(url.pathname), url.pathname);
  assert.equal(url.search, "");
  assert.equal(row.citationUrl, row.sourceUrl + "?ref=mcp");
  assert.match(row.sourceDate, /^\d{4}-\d\d-\d\d$/);
}
test("All tools return dated canonical sources, including Markdown and empty results", async (t) => {
  const lines: string[] = [];
  t.mock.method(console, "info", (v: string) => lines.push(v));
  const slug = products[0].slug;
  const invoke = async (name: string, args: object) =>
    (
      await (
        await POST(
          new Request("https://shipatoms.com/api/mcp", {
            method: "POST",
            body: JSON.stringify({
              jsonrpc: "2.0",
              method: "tools/call",
              id: 1,
              params: { name, arguments: args },
            }),
          }),
        )
      ).json()
    ).result;
  for (const name of Object.keys(tools)) {
    const result = await invoke(
      name,
      name.startsWith("search_") || name.includes("trends")
        ? {}
        : {
            slug: name === "get_project_context" ? packProjects[0].slug : slug,
          },
    );
    checkSource(result._meta);
    const text = result.content[0].text;
    assert.match(text, /\?ref=mcp/);
    if (name.endsWith("context")) {
      assert.ok(text.includes(result._meta.citationUrl));
      continue;
    }
    const value = JSON.parse(text);
    for (const row of Array.isArray(value) ? value : (value.items ?? [value]))
      checkSource(row);
    assert.equal(
      JSON.parse(lines.at(-1)!).count,
      Array.isArray(value) ? value.length : (value.items?.length ?? 1),
    );
  }
  assert.ok(lines.every((l) => !l.includes("query")));
  const empty = await invoke("search_hardware", {
    query: "esp32 secret@invalid.test 123456789",
  });
  assert.deepEqual(JSON.parse(empty.content[0].text), []);
  checkSource(empty._meta);
  assert.equal(JSON.parse(lines.at(-1)!).query, "esp32");
  const missing = await invoke("get_board_context", { slug: "absent" });
  assert.equal(missing.isError, true);
  assert.match(missing.content[0].text, /ref=mcp/);
  await invoke("get_ai_hardware_trends", { track: "absent" });
  assert.equal(JSON.parse(lines.at(-1)!).count, 0);
  await invoke("personal@example.org", {});
  assert.equal(lines.length, 12);
  assert.equal(JSON.parse(lines.at(-1)!).tool, "unknown");
});
test("All build packs and project source paths stay aligned", () => {
  for (const { slug } of packProjects) {
    const source = projectSource(slug);
    checkSource(source);
    const value = projectContext(slug)!;
    assert.ok(
      value.includes(source.citationUrl) && value.includes(source.sourceDate),
    );
  }
  for (const { slug } of products)
    assert.ok(context(slug)?.includes("/products/" + slug + "?ref=mcp"));
});
test("MCP logs retain technical search terms only and aggregate across log streams", async () => {
  const query =
    "Pat Smith pat@private.co https://user:pass@example.org/x?token=test 192.168.1.2 5556667777 sk-secret ghp_xxyy Bearer abcdefg ESP32-S3 BME280";
  assert.equal(cleanQuery({ query }), "esp32-s3 bme280");
  assert.ok(cleanQuery({ query: "arduino ".repeat(24) }).length <= 80);
  assert.equal(cleanQuery({ slug: "stm32h7-kicad" }), "stm32h7 kicad");
  const hit = callLog("search_projects", 3, { query }),
    miss = callLog("search_hardware", 0, { query });
  assert.deepEqual(Object.keys(hit), ["event", "tool", "count", "empty"]);
  const result = await summarize([
    "invalid",
    "null",
    JSON.stringify(hit),
    JSON.stringify({ message: JSON.stringify(miss) }),
    JSON.stringify({
      message: JSON.stringify(miss),
      logs: [{ message: "unrelated" }, { message: JSON.stringify(miss) }],
    }),
    JSON.stringify({
      type: "log",
      data: { message: JSON.stringify(callLog("unknown", 0, null, true)) },
    }),
  ]);
  assert.equal(result.calls, 4);
  assert.equal(result.emptyRate, 2 / 3);
  assert.deepEqual(result.topMisses, [{ query: "esp32-s3 bme280", calls: 2 }]);
  assert.equal(result.byTool.search_projects.results, 3);
});
test("A verified reset, disconnect race or broken analytics provider cannot double-count writes", () => {
  for (const success of [true, false]) {
    const calls: string[] = [];
    const params: unknown[] = [];
    const finish = startFlash("test-board", "local-bin", (name, fields) => {
      calls.push(name);
      params.push(fields);
    });
    finish(success);
    finish(!success);
    const expected = { board: "test-board", firmware: "local-bin" };
    assert.deepEqual(params, [expected, expected]);
    assert.deepEqual(calls, [
      "flash_start",
      success ? "flash_success" : "flash_fail",
    ]);
  }
  assert.doesNotThrow(() =>
    startFlash("test", "app", () => {
      throw Error();
    })(true),
  );
  for (const p of Object.values(projects)) assert.ok(index.has(appPath(p)));
  assert.doesNotMatch(
    readFileSync("public/badges/flash.svg", "utf8"),
    /<image|<script|href=|@import/,
  );
});
test("Weekly selection respects category cap, ties, live paths and safety exclusions", () => {
  assert.equal(monday("2027-01-03"), "2026-12-28");
  const catalog = ["b", "a", "c", "d", "e", "f", "g"].map((slug) => ({
    repo: "org/" + slug,
    slug,
    category: slug < "d" ? "one" : "two",
    summary: slug === "d" ? "offensive tools" : "test",
  }));
  const rows = catalog.map((p) => ({
    repo: p.repo,
    href: p.slug === "e" ? "/gone" : "/projects/" + p.slug,
    status: p.slug === "f" ? "quiet" : "active",
    score: 65,
  }));
  assert.deepEqual(
    rank(rows, catalog, () => ({ image: "test" })).map((p) => p.slug),
    ["a", "b", "g"],
  );
  assert.deepEqual(
    rank(rows, catalog, () => null),
    [],
  );
});
test("Frozen scores match the underlying scorer and only winners earn a badge that week", async () => {
  const fetchBadge = (slug: string, week: string) =>
    badge(new Request("https://shipatoms.com" + award(week, slug).path), {
      params: Promise.resolve({ project: slug + ".svg" }),
    });
  for (const week of weeks) {
    const list = (await edition(week))!;
    assert.equal(list.week, week);
    assert.ok(index.has("/top/" + week));
    assert.equal(new Set(list.items.map((p) => p.slug)).size, 10);
    const raw = JSON.parse(readFileSync("data/top/" + week + ".json", "utf8"));
    for (const item of raw.items) {
      assert.ok(
        index.has("/projects/" + item.slug) &&
          existsSync("public" + item.image),
      );
      const previous = (delta: typeof item.d7) =>
        delta
          ? { stars: item.stars - delta.stars, forks: item.forks - delta.forks }
          : null;
      const computed = score(
        raw.day,
        {
          stargazerCount: item.stars,
          forkCount: item.forks,
          pushedAt: item.push,
          createdAt: item.created,
          latestRelease: { publishedAt: item.release },
        },
        previous(item.d7),
        previous(item.d30),
        item.mentions,
        null,
        raw.shortDays,
        raw.longDays,
      );
      assert.equal(computed.score, item.score);
      const response = await fetchBadge(item.slug, week);
      assert.equal(response.status, 200);
      assert.ok((await response.text()).includes(award(week, item.slug).label));
    }
    assert.equal((await fetchBadge("unknown", week)).status, 404);
    assert.equal(
      (await fetchBadge(list.items[0].slug, "../weeks")).status,
      404,
    );
  }
});
test("Only the ten documented project profiles receive setup and troubleshooting", () => {
  assert.deepEqual(
    Object.keys(guides)
      .map((s) => s.split("--")[1])
      .sort(),
    [
      "arduino-audio-tools",
      "esp32-miniwebradio",
      "esphome-intercom",
      "nomodem",
      "pico-examples",
      "smartevse-3",
      "t-embed",
      "wican-fw",
      "xiaozhi-esp32-server",
      "yoradio",
    ],
  );
  for (const [slug, guide] of Object.entries(guides)) {
    assert.ok(profiles[slug] && index.has("/projects/" + slug));
    assert.ok(guide.setup.length && guide.trouble.length && guide.checked);
    const pack = projectContext(slug)!;
    assert.ok(pack.includes(guide.setup[0]) && pack.includes(guide.checked));
    if ("warning" in guide) assert.ok(pack.includes(guide.warning));
    assert.ok(Object.values(guide.sources).length >= 2);
    assert.ok(
      guide.sources.README.toLowerCase().includes(
        slug.replace("--", "/") + "/blob/",
      ),
    );
    if (/nomodem|smartevse|wican/.test(slug)) assert.ok("warning" in guide);
  }
});
