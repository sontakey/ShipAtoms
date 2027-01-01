import { existsSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { index } from "../lib";
import { archives, picks, previousEditions } from "../lib/picks";
import projects from "../data/projects.json";
test("monthly picks have unique live catalog pages and verified local images", () => {
  assert.ok(picks.items.length >= 5 && picks.items.length <= 8);
  assert.equal(
    new Set(picks.items.map((i) => i.slug)).size,
    picks.items.length,
  );
  for (const i of picks.items) {
    const p = projects.find((p) => p.slug === i.slug);
    assert.ok(p && index.has("/projects/" + i.slug));
    assert.equal(i.category, p.category);
    assert.ok(i.lesson.trim() && existsSync("public" + i.image));
    assert.ok(
      i.imageSource.startsWith("https://") &&
        (i.imageSource
          .toLowerCase()
          .includes("/" + p.repo.toLowerCase() + "/") ||
          i.imageSource.startsWith(
            "https://github.com/user-attachments/assets/",
          ) ||
          i.imageSource.startsWith(
            "https://repository-images.githubusercontent.com/",
          )),
    );
  }
});

test("December becomes public only after the monthly rollover", () => {
  assert.deepEqual(previousEditions("2026-12"), []);
  assert.deepEqual(previousEditions("2027-01").map((p) => p.month), ["2026-12"]);
  assert.equal(index.has("/picks/" + picks.month), false);
  for (const edition of archives) {
    assert.ok(edition.month < picks.month);
    assert.equal(index.get("/picks/" + edition.month)?.section, "hacker-tools");
  }
});
