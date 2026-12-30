import test from "node:test";
import assert from "node:assert/strict";
import {
  addressedToShipatoms,
  buildForward,
} from "../lib/newsletter/inbound-forward.mjs";

test("only forwards mail addressed to shipatoms.com", () => {
  assert.equal(addressedToShipatoms({ to: ["ShipAtoms <hello@shipatoms.com>"] }), true);
  assert.equal(addressedToShipatoms({ to: ["x@example.com"], received_for: ["sameer@shipatoms.com"] }), true);
  assert.equal(addressedToShipatoms({ to: ["hello@chatppg.com"] }), false);
  assert.equal(addressedToShipatoms({ to: ["hello@shipatoms.com.evil.example"] }), false);
});

test("forward keeps sender as reply-to and labels the recipient", () => {
  const p = buildForward({
    from: "Maker <maker@example.org>",
    to: ["hello@shipatoms.com"],
    subject: "Badge question",
    text: "Hello",
    html: "<p>Hello</p>",
    created_at: "2026-12-30T10:00:00Z",
  });
  assert.deepEqual(p.to, ["sontakey@gmail.com"]);
  assert.equal(p.reply_to, "Maker <maker@example.org>");
  assert.equal(p.subject, "[hello@shipatoms.com] Badge question");
  assert.match(p.text, /Forwarded from hello@shipatoms.com/);
  assert.match(p.html, /<p>Hello<\/p>/);
});
