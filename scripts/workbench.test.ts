import test from "node:test";
import assert from "node:assert/strict";
import {
  empty,
  visit,
  toggleSaved,
  read,
  merge,
  remove,
  shortlist,
  shared,
  paths,
} from "../lib/workbench";
import projects from "../data/projects.json";
const a = "/projects/a",
  b = "/projects/b";
test("saved lists round trip, merge without overwriting and remove independently", () => {
  const data = merge(visit(empty, a), [a, b, a]);
  assert.deepEqual(read(JSON.stringify(data)), { saved: [a, b], recent: [a] });
  assert.deepEqual(remove(data, a), { saved: [b], recent: [a] });
  assert.deepEqual(merge(data, [b, a]), data);
});
test("recent visits move to front and evict old entries", () => {
  let data = empty;
  for (let i = 0; i < 18; i++) data = visit(data, a + i);
  assert.deepEqual(visit(data, a + "9").recent, [
    a + "9",
    ...data.recent.filter((x) => x !== a + "9"),
  ]);
  assert.equal(data.recent.length, 12);
  assert.equal(data.recent.at(-1), a + "6");
});
test("reject corrupt storage, foreign paths and malformed fragments", () => {
  for (const raw of ["null", "{", "[]", '{"saved":42}'])
    assert.deepEqual(read(raw), empty);
  assert.deepEqual(
    paths([
      null,
      1,
      {},
      a,
      a,
      "//bad",
      "/projects/..",
      "/projects/%2F",
      "/projects/foo?x",
      "/projects/a/b",
    ]),
    [a],
  );
  assert.deepEqual(shared("#shortlist=../x,https://bad,%2f,ok"), [
    "/projects/ok",
  ]);
  assert.deepEqual(shared("#other=a"), []);
});
test("all project paths survive fragment sharing", () => {
  const list = projects.map((p) => "/projects/" + p.slug);
  assert.deepEqual(shared(shortlist(list)), list);
});

test("card saves never count as visits and can be reversed on detail pages", () => {
  const start = visit(empty, b);
  const saved = toggleSaved(start, a);
  assert.deepEqual(saved, { saved: [a], recent: [b] });
  assert.deepEqual(toggleSaved(read(JSON.stringify(saved)), a), start);
  assert.deepEqual(toggleSaved(start, "/tools"), start);
});

import { readBoards, selectBoard } from "../lib/workbench";
test("board history keeps the exact build per model, updates recency and caps at three", () => {
  const href = "/flash/apps/test?board=a&variant=one";
  const first = selectBoard([], "a", href);
  const again = selectBoard(selectBoard(first, "b"), "a");
  assert.deepEqual(again[0], first[0]);
  assert.equal(selectBoard(again, "a", "new")[0].href, "new");
  assert.deepEqual(
    selectBoard(selectBoard(again, "c"), "d").map((r) => r.board),
    ["d", "c", "a"],
  );
  assert.deepEqual(
    readBoards(JSON.stringify([null, ...first, ...first])),
    first,
  );
  assert.deepEqual(readBoards("{"), []);
});
import { restore, readingList } from "../lib/workbench";
test("undo preserves other tabs' edits, visits and re-saves", () => {
  const c = "/projects/c",
    d = "/projects/d";
  const latest = { saved: [c, d], recent: [d] };
  assert.deepEqual(restore(latest, [a, b, c], b), {
    saved: [b, c, d],
    recent: [d],
  });
  assert.deepEqual(restore(latest, [c, b], b).saved, [c, b, d]);
  assert.equal(restore(latest, [a, c], c), latest);
  assert.deepEqual(restore(empty, [a], a).saved, [a]);
});
test("reading list escapes link labels", () => {
  assert.equal(
    readingList([{ name: "A [kit]", href: a }]),
    "# ShipAtoms reading list\n\n- [A \\[kit\\]](https://shipatoms.com/projects/a)\n",
  );
});
