import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  pose,
  stand,
  moves,
  valid,
} from "../app/lessons/microduck/motion";
import { bodies } from "../public/models/microduck/kinematics.json";
import {
  expressions,
  initial as face,
  rgb565,
  sketch,
} from "../app/lessons/stackchan/avatar";
test("all 14 servo channels stay inside official limits", () => {
  const joints = bodies.flatMap((b) => (b.joint ? [b.joint] : []));
  assert.equal(joints.length, 14);
  assert.deepEqual(joints.map((j) => j.name).sort(), Object.keys(stand).sort());
  for (const move of moves)
    for (let i = 0; i < 100; i++) {
      const p = pose({ ...initial, move, stride: 1 }, i / 100);
      for (const { name, range } of joints)
        assert.ok(p[name] >= range[0] && p[name] <= range[1], name);
    }
});
test("sequence rejects empty or out-of-bounds steps", () => {
  assert.ok(valid([initial]));
  assert.ok(!valid([]));
  for (const patch of [
    { speed: NaN },
    { yaw: 171 },
    { pitch: -91 },
    { stride: 2 },
    { duration: 0 },
  ])
    assert.ok(!valid([initial, { ...initial, ...patch }]));
});
test("RGB565 channel placement", () =>
  assert.deepEqual(
    ["#ff0000", "#00ff00", "#0000ff", "#ffffff", "#000000"].map(rgb565),
    ["0xF800", "0x07E0", "0x001F", "0xFFFF", "0x0000"],
  ));
test("Arduino expressions, vertical first gaze and string escaping", () => {
  for (const expression of expressions) {
    const code = sketch({ ...face, expression, h: -1, v: 0.5, text: '"hi"\\' });
    assert.ok(code.includes("Expression::" + expression + ")"));
    for (const side of ["Left", "Right"])
      assert.ok(code.includes("set" + side + "Gaze(0.50f, -1.00f)"));
    assert.ok(code.includes('setSpeechText("\\"hi\\"\\\\")'));
  }
  assert.ok(!sketch(face).includes("setSpeechText"));
});
