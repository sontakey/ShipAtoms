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

import { solveOhm, ohmPairs } from "../lib/engineering";

test("all six pairs reconstruct the same DC operating point", () => {
  const expected = { V: 5, I: 0.01, R: 500, P: 0.05 };
  for (const pair of ohmPairs) {
    const [a, b] = [...pair] as (keyof typeof expected)[];
    const result = solveOhm(pair, expected[a], expected[b]);
    assert.ok(result);
    for (const k of Object.keys(expected) as (keyof typeof expected)[])
      assert.ok(Math.abs(result[k] - expected[k]) < 1e-10, pair + k);
    for (const bad of [-1, NaN, Infinity, -Infinity]) {
      assert.equal(solveOhm(pair, bad, 1), null);
      assert.equal(solveOhm(pair, 1, bad), null);
    }
  }
});
test("distinguish unpowered loads, ideal shorts and undefined results", () => {
  const off = { V: 0, I: 0, R: 10, P: 0 };
  assert.deepEqual(solveOhm("VR", 0, 10), off);
  assert.deepEqual(solveOhm("IR", 0, 10), off);
  assert.deepEqual(solveOhm("RP", 10, 0), off);
  for (const pair of ["VI", "VP", "IP", "VR", "RP"] as const)
    assert.equal(solveOhm(pair, 0, 0), null);
  assert.deepEqual(solveOhm("IP", 2, 0), { V: 0, I: 2, R: 0, P: 0 });
  assert.equal(solveOhm("VI", 1, 0), null);
  assert.equal(solveOhm("IR", 1e300, 1e300), null);
  assert.equal(solveOhm("VI", 1e-300, 1e-300), null);
});

import { copper, wireDrop } from "../lib/wire";

test("nominal AWG endpoints and 18 AWG copper at 20 C", () => {
  assert.equal(copper(36).diameter, 0.127);
  assert.ok(Math.abs(copper(-3).diameter - 11.684) < 1e-9);
  assert.equal(copper(18).area.toFixed(3), "0.823");
  assert.equal(copper(18).ohmsPerMeter.toFixed(5), "0.02095");
});
test("two equal leads, copper temperature and constant current loss", () => {
  const pair = wireDrop(18, 12, 5, 2, 20)!;
  assert.ok(Math.abs(pair.drop - 0.419) < 0.001);
  assert.equal(pair.load, 12 - pair.drop);
  assert.equal(pair.loss, 5 * pair.drop);
  assert.equal(pair.percent, 100 * pair.drop / 12);
  assert.equal(wireDrop(18, 12, 5, 2, 70)!.drop, pair.drop * 1.1965);
  assert.equal(wireDrop(18, 12, 0, 2, 20)!.load, 12);
  assert.ok(wireDrop(30, 5, 2, 10, 20)!.load < 0);
});
test("invalid wire inputs yield no estimate", () => {
  for (const args of [[17,12,1,1,20],[18,0,1,1,20],[18,61,1,1,20],[18,12,-1,1,20],
    [18,12,1,0,20],[18,12,1,1,106],[18,12,NaN,1,20],[18,12,1,Infinity,20]] as const)
    assert.equal(wireDrop(args[0], args[1], args[2], args[3], args[4]), null);
});

import { loadSetups, persistSetups, recent, setupKey, type Setup } from "../lib/setups";

test("device setups keep the latest eight and isolate calculators", () => {
  const data = new Map<string, string>();
  const store = () => ({
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, value: string) => data.set(k, value),
    removeItem: (k: string) => data.delete(k),
  } as unknown as Storage);
  const key = setupKey("led");
  let rows: Setup[] = [];
  for (let i = 0; i < 10; i++) rows = recent(rows, { name: String(i), values: ["5"] });
  assert.deepEqual(rows.map(r => r.name), "98765432".split(""));
  assert.ok(persistSetups(key, rows, store));
  assert.deepEqual(loadSetups(key, 1, () => true, store), rows);
  assert.deepEqual(loadSetups(setupKey("battery"), 1, () => true, store), []);
  assert.deepEqual(loadSetups(key, 1, () => false, store), []);
  data.set(key, '[null,{"name":"bad","values":[1]}]');
  assert.deepEqual(loadSetups(key, 1, () => true, store), []);
  assert.ok(persistSetups(key, [], store));
  assert.equal(data.size, 0);
});

test("blocked storage leaves the caller in memory-only mode", () => {
  const blocked = (): Storage => { throw new Error("denied"); };
  assert.equal(loadSetups("key", 1, () => true, blocked), null);
  assert.equal(persistSetups("key", [], blocked), false);
});

import { divider, dividerPair } from "../lib/engineering";

test("divider splits current and calculates individual losses", () => {
  const d = divider(["5", "10000", "10000", "10000", ""])!;
  assert.equal(d.open, 2.5);
  assert.ok(Math.abs(d.out - 5 / 3) < 1e-12);
  assert.equal(d.current, d.out / 5000);
  assert.ok(Math.abs(d.p1 - 4 * d.p2) < 1e-14);
  const open = divider(["5", "10000", "10000", "", ""])!;
  assert.equal(open.out, open.open);
  assert.equal(open.p1, 0.000625);
});

test("divider validates required, optional and out-of-range inputs", () => {
  for (let i = 0; i < 5; i++) {
    for (const bad of ["0", "-1", " ", "NaN", "1e999", "0x2", ...(i < 3 ? [""] : [])]) {
      const fields = ["5", "1", "1", "", ""];
      fields[i] = bad;
      assert.equal(divider(fields), null);
    }
  }
  assert.equal(divider(["5","1","1","","5"]), null);
});

test("both preferred series can hit a loaded 2 V target", () => {
  for (const series of [12, 24] as const) {
    const p = dividerPair(6, 2, 10000, series, 10000);
    assert.deepEqual([p.top, p.bottom, p.out], [10000, 10000, 2]);
  }
});

test("divider accepts resistance suffixes and preserves numeric setups", () => {
  assert.deepEqual(divider(["5","10k","4.7k","1M","3"]), divider(["5","10000","4700","1000000","3"]));
  assert.equal(divider(["5","1e3","1K","",""])?.out, 2.5);
  for (const bad of ["1m","2kk","1e2k","-1M","0k","1MΩ"]) {
    assert.equal(divider(["5",bad,"1","",""]), null);
  }
  assert.equal(divider(["5k","1","1","",""]), null);
  assert.equal(divider(["5","1","1","","1M"]), null);
});

import { printCost } from "../lib/engineering";
test("print costs include full retries and split a plate across parts", () => {
  const input = ["50","20","1000","4","125","0.20","50","2"];
  const result = printCost(input)!;
  assert.equal(result.material, 1);
  assert.equal(result.energy, 0.5);
  assert.equal(result.power, 0.1);
  assert.equal(result.total, 2.2);
  assert.equal(result.each, 1.1);
  assert.equal(printCost(input.with(6,"0"))!.retries, 0);
  assert.equal(printCost(input.with(2,"500"))!.material, 2);
  for (const [i,s] of [[0,""],[1,"-1"],[2,"0"],[3,"NaN"],[4,"1e309"],[5," "],[6,"100"],[7,"1.5"],[7,"0"]] as const)
    assert.equal(printCost(input.with(i,s)), null);
});
