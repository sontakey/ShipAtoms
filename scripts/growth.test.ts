import { card } from "@/lib/share-card";
import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { GET as svg } from "../app/badge/[project]/route";
import { GET as png } from "../app/api/og/project/[slug]/route";
import { POST } from "../app/api/submit/route";
import { badge, artCache } from "../lib/share-art";
import { listings, bySlug } from "../lib/sharing";
import { index, pageInfo } from "../lib";
import images from "../data/share-images.json";

const p = listings[0];
const getBadge = (project: string, query = "") =>
  svg(new Request("https://shipatoms.com/badge/" + project + query), {
    params: Promise.resolve({ project }),
  });
test("all badge targets are unique, indexed and keep dedicated social images", () => {
  assert.equal(bySlug.size, listings.length);
  for (const item of listings) {
    assert.ok(index.has(item.href), item.href);
    const expected =
      "https://shipatoms.com" +
      ((images as Record<string, string>)[item.href] ||
        "/api/og/project/" + item.slug);
    const meta = pageInfo(item.href);
    assert.equal(meta.openGraph.images[0].url, expected);
    assert.equal(meta.twitter.images[0], expected);
  }
});
test("badges default to light and render distinct valid themes", async () => {
  const project = p.slug + ".svg";
  const res = await getBadge(project);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "image/svg+xml; charset=utf-8");
  assert.equal(res.headers.get("cache-control"), artCache);
  const light = await res.text(),
    dark = await (await getBadge(project, "?theme=dark")).text();
  assert.equal(light, await (await getBadge(project, "?theme=light")).text());
  assert.notEqual(light, dark);
  for (const s of [light, dark]) {
    assert.ok(s.includes(p.name));
    assert.equal((await sharp(Buffer.from(s)).metadata()).format, "svg");
  }
  assert.equal((await getBadge("unknown.svg")).status, 404);
  assert.equal((await getBadge(p.slug)).status, 404);
});
test("XML metacharacters stay text in both formats", async () => {
  const name = `<&>"'`;
  for (const source of [badge(name, false), card({ ...p, name })]) {
    if (source.includes("1200")) assert.doesNotMatch(source, /<text/);
    assert.ok(source.includes("&lt;&amp;&gt;&quot;&apos;"));
    await sharp(Buffer.from(source)).png().toBuffer();
  }
});
test("share endpoint returns a 1200 by 630 PNG", async () => {
  const get = (slug: string) =>
    png(new Request("https://shipatoms.com"), {
      params: Promise.resolve({ slug }),
    });
  const res = await get(p.slug);
  assert.equal(res.headers.get("content-type"), "image/png");
  const { format, width, height } = await sharp(
    Buffer.from(await res.arrayBuffer()),
  ).metadata();
  assert.deepEqual([format, width, height], ["png", 1200, 630]);
  assert.equal((await get("unknown")).status, 404);
});
test("mock submissions validate fields, reject traps and throttle repeats", async (t) => {
  const mode = process.env.NEWSLETTER_MODE;
  process.env.NEWSLETTER_MODE = "mock";
  t.after(() => {
    if (mode === undefined) delete process.env.NEWSLETTER_MODE;
    else process.env.NEWSLETTER_MODE = mode;
  });
  const send = (extra: object) =>
    POST(
      new Request("https://shipatoms.com/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          repo: "https://github.com/maker/build",
          email: "maker@example.com",
          notes: "Read a sensor over I2C.",
          ...extra,
        }),
      }),
    );
  for (const extra of [
    { website: "bot" },
    { repo: "http://github.com/maker/build" },
    { repo: "https://github.com.example.com/a/b" },
    { repo: "https://github.com/user" },
    { demo: "javascript:alert(1)" },
    { email: "" },
    { notes: "" },
  ])
    assert.equal((await send(extra)).status, 400);
  const result = await send({
    repo: "https://gitlab.com/group/sub/project",
    demo: "https://example.com",
  });
  assert.equal(result.status, 200);
  assert.equal((await result.json()).mock, true);
  for (let i = 0; i < 4; i++) assert.equal((await send({})).status, 200);
  assert.equal((await send({})).status, 429);
});
