import test from "node:test";
import assert from "node:assert/strict";
import { items, related } from "../lib/unified";
import { readState, query, match } from "../lib/filters";
const device = "m5stack-stackchan";
test("StackChan search matches the complete device collection without duplicates", () => {
  const expected = items.filter((x) => match(x, { device }));
  assert.equal(new Set(items.map((x) => x.href)).size, items.length);
  for (const q of ["StackChan", "stack-chan", "stack chan"])
    assert.deepEqual(
      items.filter((x) => match(x, { q })),
      expected,
    );
  for (const id of [
    "m5stack--stackchan",
    "stack-chan--m5stack-avatar",
    "yeq6x--stackchan-strider",
    "m5stack--stackchan-bsp",
    "robo8080--ai_stackchan2",
  ])
    assert.ok(expected.some((x) => x.href.endsWith("/" + id)));
  const product = "/products/" + device;
  for (const x of expected.filter((x) => x.href !== product)) {
    assert.ok(related(product).includes(x));
    assert.ok(related(x.href).some((r) => r.href === product));
  }
});
test("URL filters compose and survive round trip", () => {
  const state = {
    q: "stack chan",
    device,
    type: "software",
    license: "mit",
    sort: "az",
  };
  assert.deepEqual(readState("?" + query(state)), state);
  const rows = items.filter((x) => match(x, state));
  assert.ok(rows.length > 5);
  assert.ok(
    rows.every(
      (x) => x.href.startsWith("/software/") && x.license.includes("mit"),
    ),
  );
});
