import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
const base = "http://127.0.0.1:3348",
  api = base + "/api/newsletter",
  uid = randomUUID().slice(0, 8);
const address = (n) => uid + n + "@example.com";
let count = 0;
function ok(test, label) {
  assert.ok(test, label);
  console.log(++count, label);
}
const read = (f) => JSON.parse(fs.readFileSync(f));
function file(email) {
  return (
    ".newsletter-store/" +
    createHash("sha256").update(email).digest("hex") +
    ".json"
  );
}
const inbox = () =>
  fs
    .readdirSync(".newsletter-outbox")
    .map((f) => read(".newsletter-outbox/" + f));
function links(email) {
  const row = read(file(email));
  const msg = inbox().find(
    (m) =>
      m.to === email &&
      m.subject === "Confirm your email for Field Notes" &&
      createHash("sha256")
        .update(m.text.match(/confirm\?token=(\w+)/)[1])
        .digest("hex") === row.confirm_hash,
  );
  const [confirm, unsubscribe] = msg.text.match(/http:\/\/127[^\s]+/g);
  assert.equal(msg.headers["List-Unsubscribe"], "<" + unsubscribe + ">");
  assert.equal(
    msg.headers["List-Unsubscribe-Post"],
    "List-Unsubscribe=One-Click",
  );
  assert(msg.html.includes(confirm));
  return { confirm, unsubscribe };
}
async function signup(n, patch = {}, headers = {}, ip = n) {
  const res = await fetch(api, {
    method: "POST",
    headers: {
      origin: base,
      "Content-Type": "application/json",
      "x-forwarded-for": uid + ip,
      ...headers,
    },
    body: JSON.stringify({
      email: address(n),
      consent: true,
      token: "mock-pass",
      ...patch,
    }),
  });
  return res.status;
}
async function visit(url, status) {
  assert(url.startsWith(api + "/"));
  const r = await fetch(url, { redirect: "manual" });
  assert.equal(r.status, 303);
  assert.equal(
    new URL(r.headers.get("location")).searchParams.get("status"),
    status,
  );
  return r;
}
const a = address("a");
ok(
  (await signup("a")) === 200 && read(file(a)).status === "pending",
  "pending",
);
const first = links(a);
ok(
  !JSON.stringify(read(file(a))).includes(first.confirm.split("=")[1]),
  "mock MIME fields and hashed token",
);
ok(
  (await visit(first.confirm, "ok")).headers
    .get("set-cookie")
    .includes("sa_sub=1") && read(file(a)).status === "confirmed",
  "confirmed",
);
await visit(first.confirm, "invalid");
ok(true, "single-use");
await visit(api + "/confirm?token=bad", "invalid");
ok(true, "invalid");
ok(
  (await signup("a")) === 200 &&
    inbox().filter((m) => m.to === a).length === 2 &&
    inbox().some(
      (m) =>
        m.to === a &&
        m.subject === "Welcome to Field Notes" &&
        m.text.includes("/newsletter?ref=") &&
        m.text.includes("/newsletter/pack"),
    ),
  "confirmed duplicate",
);
await visit(first.unsubscribe, "ok");
ok(read(file(a)).status === "unsubscribed", "GET unsubscribe");
await signup("a");
const again = links(a);
await visit(again.confirm, "ok");
ok(read(file(a)).status === "confirmed", "resubscribe");
await visit(first.unsubscribe, "invalid");
ok(
  (
    await fetch(again.unsubscribe, {
      method: "POST",
      body: new URLSearchParams({ "List-Unsubscribe": "One-Click" }),
    })
  ).ok && read(file(a)).status === "unsubscribed",
  "one-click and rotated token",
);
for (const email of [
  "",
  ".bad@example.com",
  "bad",
  "a@@example.com",
  "a b@example.com",
  "a".repeat(260) + "@example.com",
])
  assert.equal(await signup("bad", { email }), 400);
ok(true, "invalid emails");
ok((await signup("bad", { consent: undefined })) === 400, "missing consent");
ok(
  (await signup("trap", { website: "spam" })) === 200 &&
    !fs.existsSync(file(address("trap"))),
  "honeypot",
);
ok((await signup("bad", { extra: "x".repeat(4097) })) === 413, "body cap");
ok(
  (await signup("bad", {}, { "Content-Type": "text/plain" })) === 415,
  "media type",
);
ok(
  (await signup("bad", {}, { origin: "https://example.com" })) === 403,
  "cross origin",
);
for (let i = 0; i < 6; i++)
  assert.equal(await signup("repeat", {}, {}, String(i)), i < 3 ? 200 : 429);
ok(
  inbox().filter((m) => m.to === address("repeat")).length === 3,
  "three sends",
);
await signup("expired");
const expired = links(address("expired")),
  path = file(address("expired"));
fs.writeFileSync(path, JSON.stringify({ ...read(path), expires: 1 }));
await visit(expired.confirm, "expired");
ok(true, "expiry");
await signup("cap");
await visit(links(address("cap")).confirm, "ok");
for (let i = 1; i < 6; i++)
  assert.equal(await signup("cap", {}, {}, String(i)), i < 5 ? 200 : 429);
ok(true, "per email across IPs");
for (let i = 0; i < 21; i++)
  assert.equal(await signup("rate" + i, {}, {}, "shared"), i < 20 ? 200 : 429);
ok(true, "per IP");
for (const kind of ["bounced", "complained"]) {
  const email = address(kind);
  await signup(kind);
  const body = JSON.stringify({ type: "email." + kind, data: { to: [email] } }),
    id = randomUUID(),
    stamp = String(Math.floor(Date.now() / 1000));
  const sign = createHmac("sha256", "test-only")
    .update(id + "." + stamp + "." + body)
    .digest("base64");
  const hook = (s) =>
    fetch(base + "/api/resend/webhook", {
      method: "POST",
      body,
      headers: {
        "svix-id": id,
        "svix-timestamp": stamp,
        "svix-signature": "v1," + s,
      },
    });
  assert.equal((await hook("bad")).status, 401);
  assert.equal((await hook(sign)).status, 204);
  ok(
    read(file(email)).status === kind &&
      (await signup(kind)) === 200 &&
      inbox().filter((m) => m.to === email).length === 1,
    "signed " + kind + " and suppression",
  );
}
for (const [suffix, expected] of [
  ["", "Project,Hardware"],
  ["?tools=1", "# ShipAtoms"],
]) {
  const r = await fetch(api + "/download" + suffix);
  ok(
    r.headers.has("Content-Disposition") &&
      (await r.text()).startsWith(expected),
    "download " + suffix,
  );
}
for (const page of ["confirmed", "unsubscribed"])
  ok(
    /noindex/.test(await (await fetch(base + "/newsletter/" + page)).text()),
    page + " noindex",
  );
for (const args of [
  ["draft"],
  ["send"],
  ["send", "--test"],
  ["send", "--send"],
  [
    "send",
    "--send",
    "--confirm=" +
      (fs.existsSync(".newsletter-issues/draft.json")
        ? read(".newsletter-issues/draft.json").slug
        : "blocked"),
  ],
]) {
  const [script, ...flags] = args;
  const before = inbox().length;
  const r = spawnSync(
    process.execPath,
    ["scripts/newsletter/" + script + ".mjs", ...flags],
    { env: { ...process.env, NEWSLETTER_MODE: "mock", VERCEL_ENV: "preview" } },
  );
  ok(
    (flags.includes("--send") ? r.status !== 0 : r.status === 0) &&
      inbox().length === before + Number(flags.includes("--test")),
    args.join(" "),
  );
}
ok(
  read(".newsletter-issues/draft.json").html.includes("utm_campaign="),
  "digest tracking",
);
