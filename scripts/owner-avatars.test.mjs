import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { repositoryOwners } from "./owner-avatars.mjs";

const avatars = JSON.parse(fs.readFileSync("data/owner-avatars.json", "utf8"));
const wearable = JSON.parse(
  fs.readFileSync("data/wearable-media.json", "utf8"),
);

test("repository owners have cached official avatars", () => {
  for (const [owner, avatar] of Object.entries(avatars)) {
    assert.equal(owner, owner.toLowerCase());
    assert.ok(avatar.path.startsWith("/"), owner);
    assert.ok(
      fs.existsSync("public" + avatar.path),
      owner + ": " + avatar.path,
    );
    assert.match(avatar.source, /^https:\/\//, owner);
  }
  // New entries use their GitHub avatar until npm run avatars caches it.
  assert.ok(avatars["pollen-robotics"]);
  for (const [repo, entry] of Object.entries(wearable)) {
    const owner = new URL(repo).pathname.split("/")[1].toLowerCase();
    if (avatars[owner]) assert.ok(entry.logo, repo);
  }
  assert.ok(repositoryOwners().has("pollen-robotics"));
});

test("Daily Five owners have cached avatars across all editions", () => {
  for (const owner of repositoryOwners(true).keys())
    assert.ok(avatars[owner], owner);
});
