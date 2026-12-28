import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const cases = [
  "stateless",
  "closed",
  "500",
  "timeout",
  "captcha",
  "preview",
  "preferences",
  "address-missing",
  "address-blank",
  "address-placeholder",
];
if (!process.argv[2]) {
  for (const scenario of cases) {
    const result = spawnSync(
      process.execPath,
      ["--experimental-strip-types", process.argv[1], scenario],
      {
        stdio: "inherit",
        env: {
          PATH: process.env.PATH,
          NODE_ENV: "test",
          NEWSLETTER_MODE: "mock",
        },
      },
    );
    assert.equal(result.status, 0);
    console.log(scenario, "passed");
  }
} else {
  const scenario = process.argv[2];
  if (scenario.startsWith("address-")) {
    Object.assign(process.env, {
      VERCEL: "1",
      VERCEL_ENV: "production",
      NODE_ENV: "production",
      NEWSLETTER_MODE: "production",
      SUPABASE_URL: "https://example.com",
      SUPABASE_SERVICE_ROLE_KEY: "mock",
      RESEND_API_KEY: "mock",
      RESEND_NEWSLETTER_SEGMENT_ID: "mock",
      RESEND_NEWSLETTER_TOPIC_ID: "mock",
      RESEND_WEBHOOK_SECRET: "mock",
      NEWSLETTER_IP_SECRET: "mock",
      NEWSLETTER_FROM: "notes@example.com",
      TURNSTILE_SECRET_KEY: "mock",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "mock",
    });
    if (scenario === "address-blank")
      process.env.NEWSLETTER_POSTAL_ADDRESS = "   ";
    if (scenario === "address-placeholder")
      process.env.NEWSLETTER_POSTAL_ADDRESS = "Local preview only";
  }
  if (scenario === "closed") delete process.env.NEWSLETTER_MODE;
  if (scenario === "captcha")
    Object.assign(process.env, {
      TURNSTILE_SECRET_KEY: "mock",
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: "mock",
    });
  if (scenario === "preview")
    Object.assign(process.env, {
      VERCEL_ENV: "preview",
      NODE_ENV: "production",
      NEWSLETTER_MODE: "production",
      RESEND_API_KEY: "mock",
    });
  if (scenario === "preferences") process.env.NEWSLETTER_MOCK_PREFERENCES = "1";
  process.env.NEWSLETTER_MOCK_FAILURE = scenario;
  let requests = 0;
  globalThis.fetch = () => {
    requests++;
    throw Error("Network disabled");
  };
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec.startsWith("@/"))
        return {
          shortCircuit: true,
          url: pathToFileURL(
            spec.slice(2) + (spec.endsWith(".mjs") ? "" : ".ts"),
          ).href,
        };
      if (spec === "./store") return next("./store.ts", ctx);
      return next(spec, ctx);
    },
  });
  if (scenario === "stateless") {
    Object.assign(process.env, {
      NEWSLETTER_MODE: "production",
      VERCEL: "1",
      VERCEL_ENV: "production",
      NODE_ENV: "production",
      NEWSLETTER_SIGNING_SECRET: "a".repeat(64),
      NEWSLETTER_IP_SECRET: "salt",
      RESEND_API_KEY: "test",
      RESEND_WEBHOOK_SECRET: "whsec_dGVzdC1vbmx5",
      RESEND_NEWSLETTER_SEGMENT_ID: "segment",
      RESEND_NEWSLETTER_TOPIC_ID: "topic",
      NEWSLETTER_FROM: "test@example.com",
      NEWSLETTER_POSTAL_ADDRESS: "Test address",
    });
    const { POST } = await import("../../app/api/newsletter/route.ts");
    const { GET } = await import("../../app/api/newsletter/confirm/route.ts");
    const remove =
      await import("../../app/api/newsletter/unsubscribe/route.ts");
    const webhook = await import("../../app/api/resend/webhook/route.ts");
    const calls = [],
      origin = "https://shipatoms.com",
      email = "test+tag@example.com";
    let exists = false,
      fail = false;
    globalThis.fetch = async (url, { method, body }) => {
      assert(url.startsWith("https://api.resend.com/"));
      const path = url.slice("https://api.resend.com/".length);
      calls.push([method, path, body && JSON.parse(body)]);
      if (method === "GET" && !exists)
        return new Response(null, { status: 404 });
      if (path === "contacts") exists = true;
      if (fail) return new Response(null, { status: 429 });
      return Response.json({ id: "test", unsubscribed: false });
    };
    const signup = () =>
      POST(
        new Request(origin + "/api/newsletter", {
          method: "POST",
          headers: { origin, "content-type": "application/json" },
          body: JSON.stringify({ email, consent: true }),
        }),
      );
    assert.equal((await signup()).status, 200);
    const message = calls[0][2];
    assert.equal(calls[0][1], "emails");
    assert(message.html.includes("Test address"));
    const urls = message.text.match(/https:\S+/g);
    const action = (name) =>
      urls.find((url) => url.startsWith(origin + "/api/newsletter/" + name + "?token="));
    const link = action("confirm");
    const unsubscribe = action("unsubscribe");
    assert(link && unsubscribe);
    assert(message.html.includes(link) && message.html.includes(unsubscribe));
    assert.equal(message.headers["List-Unsubscribe"], "<" + unsubscribe + ">");
    const confirm = async (url) => (await GET(new Request(url))).headers;
    assert.match((await confirm(link + "x")).get("location"), /invalid/);
    assert.match((await confirm(unsubscribe)).get("location"), /invalid/);
    const now = Date.now;
    Date.now = () => now() + 172800001;
    assert.match((await confirm(link)).get("location"), /expired/);
    Date.now = now;
    assert.equal(calls.length, 1);
    assert.match((await confirm(link)).get("set-cookie"), /sa_sub=1/);
    const checkWelcome = () => {
      const [method, path, welcome] = calls.pop();
      assert.equal(method, "POST");
      assert.equal(path, "emails");
      assert.equal(welcome.subject, "Welcome to Field Notes");
      assert.ok(welcome.text.includes(origin + "/newsletter?ref="));
      assert.ok(welcome.html.includes(origin + "/newsletter/pack"));
    };
    checkWelcome();
    assert.deepEqual(calls.at(-2), [
      "POST",
      "contacts",
      { email, segments: [{ id: "segment" }] },
    ]);
    const check = (value) =>
      assert.deepEqual(calls.at(-1), [
        "PATCH",
        "contacts/" + encodeURIComponent(email) + "/topics",
        [{ id: "topic", subscription: value }],
      ]);
    check("opt_in");
    await confirm(link);
    checkWelcome();
    assert.match(calls.at(-2)[1], /segments\/segment$/);
    check("opt_in");
    assert.equal(
      (
        await remove.POST(
          new Request(unsubscribe, {
            method: "POST",
            body: "List-Unsubscribe=One-Click",
          }),
        )
      ).status,
      200,
    );
    check("opt_out");
    assert.match(
      (await remove.GET(new Request(unsubscribe))).headers.get("location"),
      /unsubscribed.*ok/,
    );
    check("opt_out");
    for (const type of ["email.bounced", "email.complained"]) {
      const body = JSON.stringify({
        type,
        data: { to: ["other@example.com", email] },
      });
      const stamp = String(Math.floor(now() / 1000));
      const sig = (await import("node:crypto"))
        .createHmac("sha256", "test-only")
        .update("id." + stamp + "." + body)
        .digest("base64");
      const before = calls.length;
      assert.equal(
        (
          await webhook.POST(
            new Request(origin, {
              method: "POST",
              body,
              headers: {
                "svix-id": "id",
                "svix-timestamp": stamp,
                "svix-signature": "v1," + sig,
              },
            }),
          )
        ).status,
        204,
      );
      assert.equal(calls.length - before, 4);
      check("opt_out");
    }
    fail = true;
    assert.match((await confirm(link)).get("location"), /error/);
    assert.equal((await signup()).status, 503);
    process.exit(0);
  }
  const { POST } = await import("../../app/api/newsletter/route.ts");
  const origin = "http://127.0.0.1:3348",
    email = randomUUID() + "@example.com";
  const r = await POST(
    new Request(origin + "/api/newsletter", {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify({ email, consent: true, token: "bad" }),
    }),
  );
  assert.equal(
    r.status,
    scenario === "captcha" ? 400 : scenario === "preferences" ? 200 : 503,
  );
  const text = await r.text();
  assert(!/example.com|500|timeout/i.test(text));
  if (scenario === "preferences") {
    const fs = await import("node:fs");
    const message = fs
      .readdirSync(".newsletter-outbox")
      .map((f) => JSON.parse(fs.readFileSync(".newsletter-outbox/" + f)))
      .find((m) => m.to === email);
    const { GET } = await import("../../app/api/newsletter/confirm/route.ts");
    assert.match(
      (await GET(new Request(message.text.match(/http:\S+/)[0]))).headers.get(
        "location",
      ),
      /status=preferences$/,
    );
  }
  assert.equal(requests, 0);
}
