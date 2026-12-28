import test from "node:test";
import assert from "node:assert/strict";
import {
  match,
  results,
  orders,
  compare,
  save,
  restore,
  key,
} from "../lib/finder";
import * as data from "../lib/finder-data";
import { experiments, groups } from "../lib/finder-data";
test("all requirements must match, unrelated and partial hardware stay out", () => {
  const pico = "raspberry-pi-pico";
  const [ready, near] = match(experiments, [pico], orders[0]);
  assert.deepEqual(
    ready.map((x) => x.name),
    ["Pico heartbeat"],
  );
  assert.ok(near.some((x) => x.missing === "BMP280"));
  assert.equal(match(experiments, [pico, "BMP280"], orders[0])[0].length, 2);
  assert.deepEqual(
    match(experiments, ["ESP32 family", "raspberry-pi-5"], orders[0]),
    [[], []],
  );
  assert.equal(
    match(
      experiments,
      [...Object.values(groups).flat(), ...data.devices.map((d) => d.id)],
      orders[0],
    )[0].length,
    16,
  );
});
test("unknowns last in both directions for both keys", () => {
  const unknown: import("../lib/finder").Build = {
    name: "A",
    parts: [],
    note: "",
    href: "",
  };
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
test("product links resolve, and a relationship never proves a complete build", () => {
  const ids = data.devices.map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 129);
  for (const id of ids)
    assert.ok(
      Object.values(results(data, [id], orders[0])).some((rows) => rows.length),
      id,
    );
  for (const host of data.hosts) assert.ok(ids.includes(host), host);
  for (const alias of Object.values(data.aliases))
    assert.ok(ids.includes(alias), alias);
  const duck = results(data, ["pollen-robotics-microduck"], orders[0]);
  assert.equal(duck.ready.length, 0);
  assert.ok(duck.related.length && duck.software.length && duck.lessons.length);
  const chip = results(data, ["ESP32 family"], orders[0]);
  assert.equal(chip.ready.length + chip.direct.length + chip.near.length, 0);
  assert.ok(chip.family.length);
});
test("one sensor completes the sketch across platforms, alternate boards do not duplicate it", () => {
  for (const id of [
    "arduino-uno-r3",
    "raspberry-pi-pico",
    data.hosts[0],
    "seeed-studio-xiao-esp32s3",
  ]) {
    const before = results(data, [id], orders[0]);
    assert.equal(before.near.filter((x) => x.missing === "BME280").length, 1);
    const after = results(data, [id, "BME280"], orders[0]);
    assert.equal(
      after.ready.filter((x) => x.parts.includes("BME280")).length,
      1,
    );
    assert.ok(after.direct.some((x) => x.name === "esp32-weather-epd"));
    assert.ok(!after.ready.some((x) => x.name === "esp32-weather-epd"));
  }
  assert.equal(
    results(data, [...data.hosts, "BME280"], orders[0]).ready.filter(
      (x) => x.parts.includes("BME280") && x.reason === "I2C adaptation",
    ).length,
    1,
  );
});
test("legacy board labels and aliases migrate without duplicating hardware", () => {
  const s = {
    getItem: () =>
      JSON.stringify([
        "Arduino UNO R3",
        "XIAO ESP32S3",
        "seeed_xiao_esp32s3",
        "BMP280",
        "unknown",
      ]),
  } as unknown as Storage;
  assert.deepEqual(
    restore(s, [...data.devices.map((x) => x.id), "BMP280"], data.aliases),
    ["arduino-uno-r3", "seeed-studio-xiao-esp32s3", "BMP280"],
  );
});

import { duplicateLabels } from "../lib/duplicateTitles";

test("project labels distinguish distinct repos sharing a normalized title", () => {
  const labels = duplicateLabels([
    { name: " Solo ", repo: "One/Solo" },
    { name: "solo", repo: "one/solo" },
    { name: " Kit ", repo: "Maker/Kit" },
    { name: " KIT ", repo: "Kit/Kit" },
    { name: "KIT", repo: "Other/Kit" },
    { name: "kit", repo: "Other/Kit2" },
  ]);
  assert.equal(labels.has("one/solo"), false);
  assert.equal(labels.get("kit/kit"), "Kit/Kit");
  assert.equal(labels.get("maker/kit"), "Maker");
  assert.equal(labels.get("other/kit"), "Other/Kit");
  assert.equal(labels.get("other/kit2"), "Other/Kit2");
});
