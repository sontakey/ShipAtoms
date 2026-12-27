import test from "node:test";
import assert from "node:assert/strict";
import { match, orders, compare, save, restore, key } from "../lib/finder";
import { experiments, groups } from "../lib/finder-data";
test("all requirements must match, unrelated and partial hardware stay out", () => {
  const pico = "Raspberry Pi Pico (RP2040)";
  const [ready, near] = match(experiments, [pico], orders[0]);
  assert.deepEqual(
    ready.map((x) => x.name),
    ["Pico heartbeat"],
  );
  assert.ok(near.some((x) => x.note === "Missing: BMP280"));
  assert.equal(match(experiments, [pico, "BMP280"], orders[0])[0].length, 2);
  assert.deepEqual(
    match(experiments, ["ESP32 family", "Raspberry Pi 5"], orders[0]),
    [[], []],
  );
  assert.equal(
    match(experiments, Object.values(groups).flat(), orders[0])[0].length,
    16,
  );
});
test("unknowns last in both directions for both keys", () => {
  const unknown: import("../lib/finder").Build = { name: "A", parts: [], note: "", href: "" };
  orders.forEach((o, i) => {
    const sorted = [
      unknown,
      { ...unknown, level: 2, minutes: 10 },
      { ...unknown, level: 1, minutes: 40 },
    ].sort((a, b) => compare(a, b, o));
    assert.equal(sorted[2], unknown);
    assert.equal(sorted[0].level, [1, 2, 2, 1][i]);
  });
});
test("storage round trip prunes stale entries and preserves other keys", () => {
  const data = new Map([["other", "yes"]]);
  const s = {
    getItem: (k: string) => data.get(k),
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
  } as unknown as Storage;
  save(s, ["a", "b", "a"]);
  assert.deepEqual(restore(s, ["a"]), ["a"]);
  data.set(key, "null");
  assert.deepEqual(restore(s, ["a"]), []);
  data.set(key, "{");
  assert.throws(() => restore(s, []));
  save(s, []);
  assert.deepEqual([...data], [["other", "yes"]]);
});
