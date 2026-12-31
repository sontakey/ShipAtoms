import test from "node:test";
import assert from "node:assert/strict";
import { battery, standard, trace } from "../lib/engineering";

test("IPC sizing and copper loss use the same cross section", () => {
  const external = trace(1, 10, 1, false, 100);
  assert.ok(Math.abs(external.mil - 11.81) < 0.02);
  assert.ok(Math.abs(external.resistance - 0.1706) < 0.001);
  assert.equal(trace(1, 10, 2, false, 100).mil, external.mil / 2);
  assert.ok(trace(1, 10, 1, true, 100).mil > external.mil * 2);
  const two = trace(2, 10, 1, false, 50);
  assert.equal(two.loss, 2 * two.drop);
});
test("standard resistance rounds upward across decades", () => {
  assert.equal(standard(500, 12), 560);
  assert.equal(standard(500, 24), 510);
  assert.equal(standard(150, 12), 150);
  assert.equal(standard(911, 24), 1000);
  assert.equal(standard(9, 12), 10);
});
test("wake and sleep charge share one reporting interval", () => {
  const t = battery(1200, 80, 120, 3, 7, 597, 3.7);
  assert.equal(t.average, 0.606965);
  assert.equal(t.duty, 0.5);
  assert.equal(t.hours, 960 / t.average);
  assert.ok(Math.abs(t.joules - 1.3474623) < 1e-9);
});

import { readSetup, setupQuery } from "../lib/engineering";

test("calculator links restore units, copper choices and optional blanks", () => {
  for (const [id, raw, unit, layer, weight] of [
    ["pcb-trace-width-calculator", ["2", "10", ""], 1, 1, 3],
    ["battery-life-calculator", ["500", "80", "5", "2", "0", "0.5", "3.7"], 1, 0, 1],
    ["led-resistor-calculator", ["12", "3.2", "1e+1", "2"], 0, 0, 1],
  ] as [string, string[], number, number, number][]) {
    const query = setupQuery(id, raw, unit, layer, weight);
    assert.deepEqual(readSetup(id, query), { raw, unit, layer, weight });
    assert.equal(readSetup(id, query.split("&").slice(1).join("&")), undefined);
    assert.equal(readSetup(id, query.replace(/=[^&]*/, "=bad")), undefined);
  }
});
