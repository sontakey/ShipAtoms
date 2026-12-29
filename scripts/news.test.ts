import test from "node:test";
import assert from "node:assert/strict";
import { news, validateStory } from "../lib/news";
import editions from "../data/daily/editions.json";
import curated from "../data/news/items.json";
test("Chicago news days preserve Daily five order, winners and sources", () => {
  for (const { date, items } of news) {
    const repos = items.flatMap((i) => (i.repo ? [i.repo.toLowerCase()] : []));
    assert.equal(new Set(repos).size, repos.length);
    assert.ok(items.every((i) => !i.url.includes("api.github.com")));
    assert.ok(items.filter((i) => i.post && !i.bench).length <= 3);
  }
  for (const e of editions) {
    const rows = news
      .find((d) => d.date === e.date)!
      .items.filter((i) => i.bench);
    assert.deepEqual(
      rows.map((i) => i.repo),
      e.items.map((i) => i.repo),
    );
    assert.deepEqual(
      rows.filter((i) => i.pick).map((i) => i.repo),
      [e.items.reduce((a, b) => (a.score >= b.score ? a : b)).repo],
    );
  }
  for (const bad of [
    { url: "http://example.org" },
    { publishedAt: "invalid" },
    { credit: "" },
  ])
    assert.throws(() => validateStory({ ...curated[0], ...bad }));
});
