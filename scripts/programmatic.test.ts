import test from "node:test";
import assert from "node:assert/strict";
import { base, pages, pageInfo, index } from "../lib";
import {
  boards,
  chipReady,
  chips,
  guides,
  pairs,
  programPages,
  qualifies,
} from "../lib/programmatic";
import { programData } from "../lib/program-schema";
import { Schema } from "../components/Schema";

test("thresholds count distinct sourced targets and repositories", () => {
  assert.deepEqual([guides.length, pairs.length, chips.length], [17, 12, 5]);
  for (const b of boards) {
    assert.equal(guides.includes(b), b.apps.length >= 3);
    assert.ok(b.image && b.chip && b.officialUrl && b.note);
    assert.ok(
      b.apps.every(
        (p) =>
          p.method && p.repo && p.license && index.has("/flash/apps/" + p.slug),
      ),
    );
    assert.equal(qualifies({ ...b, apps: Array(3).fill(b.apps[0]) }), false);
  }
  for (const { a, b } of pairs)
    for (const x of [a, b])
      assert.ok(
        x.apps.length &&
          x.spec.docsUrl &&
          x.spec.cpu &&
          x.spec.flash &&
          x.spec.gpioAndInterfaces,
      );
  for (const c of chips) {
    assert.equal(chipReady(c.rows.slice(0, 4)), false);
    assert.equal(chipReady(c.rows.slice(0, 5)), true);
    assert.ok(
      c.matches.length && c.rows.every((p) => index.has("/projects/" + p.slug)),
    );
  }
  assert.ok(!chips.some((c) => c.chip === "ESP32-S2"));
});
test("each page has unique metadata and matching structured data", () => {
  const urls = [...programPages.map((p) => p.href), "/chips", "/how-to-flash"];
  for (const key of ["title", "description"] as const)
    assert.equal(
      new Set(urls.map((path) => pageInfo(path)[key])).size,
      urls.length,
    );
  for (const path of urls) {
    assert.equal(pages.filter((p) => p.href === path).length, 1);
    assert.equal(pageInfo(path).alternates.canonical, base + path);
    const { objects, b, c, pair } = programData(path);
    const json = JSON.parse(
      Schema({ path, objects }).props.dangerouslySetInnerHTML.__html,
    );
    assert.equal(json["@context"], "https://schema.org");
    const nodes = new Map<string, any>(
      json["@graph"].map((o: any) => [o["@type"], o]),
    );
    assert.equal(
      nodes.get("BreadcrumbList").itemListElement.at(-1).item,
      base + path,
    );
    assert.equal(
      nodes.get(
        b
          ? "HowTo"
          : pair || path === "/newsletter/pack"
            ? "WebPage"
            : "CollectionPage",
      ).url,
      base + path,
    );
    if (b) assert.ok(nodes.get("HowTo").step.length >= 5);
    if (b || pair) assert.ok(nodes.get("FAQPage").mainEntity.length >= 2);
    if (c) {
      // The source must cover every chip project. The emitted sample must
      // preserve its exact order and point to the corresponding page names.
      const expected = c.rows.map((p) => base + "/projects/" + p.slug);
      const source = objects.find((o) => "itemListElement" in o) as {
        itemListElement: { url: string }[];
      };
      assert.deepEqual(
        source.itemListElement.map((x) => x.url),
        expected,
      );
      const list = nodes.get("ItemList");
      assert.deepEqual(
        list.itemListElement.map((x: { url: string }) => x.url),
        expected.slice(0, 24),
      );
      assert.equal(list.numberOfItems, Math.min(24, c.rows.length));
      assert.equal(nodes.get("CollectionPage").mainEntity["@id"], list["@id"]);
    }
  }
});
test("stateless signup carries only a valid referral and sends a personal welcome", async (t) => {
  const key = "local-test-secret-for-signing-only-123";
  Object.assign(process.env, {
    NEWSLETTER_SIGNING_SECRET: key,
    NEWSLETTER_MODE: "production",
    VERCEL_ENV: "production",
    NODE_ENV: "production",
    VERCEL: "1",
    SUPABASE_URL: "",
    RESEND_NEWSLETTER_SEGMENT_ID: "segment",
    RESEND_NEWSLETTER_TOPIC_ID: "topic",
    NEWSLETTER_FROM: "notes@example.com",
    RESEND_API_KEY: "mock",
    NEWSLETTER_POSTAL_ADDRESS: "Example",
    RESEND_WEBHOOK_SECRET: key,
    NEWSLETTER_IP_SECRET: key,
    TURNSTILE_SECRET_KEY: "",
  });
  const sent: any[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    if (url.endsWith("/emails")) sent.push(JSON.parse(String(init.body)));
    return Response.json({});
  });
  const { validRef, referral, readSigned, shareUrl } =
    await import("../lib/newsletter/tokens");
  const { POST } = await import("../app/api/newsletter/route");
  const { GET } = await import("../app/api/newsletter/confirm/route");
  const ref = referral("friend@example.com"),
    email = "maker@example.com";
  assert.equal(ref, referral(" FRIEND@example.com "));
  assert.equal(validRef(ref), ref);
  assert.notEqual(ref, referral(email));
  for (const bad of [
    null,
    [],
    {},
    ref + " ",
    ref + "\n",
    "<script>",
    ref.slice(0, -1) + (ref.endsWith("a") ? "b" : "a"),
  ])
    assert.equal(validRef(bad), "");
  const result = await POST(
    new Request(base + "/api/newsletter", {
      method: "POST",
      headers: { origin: base, "content-type": "application/json" },
      body: JSON.stringify({ email, ref, consent: true }),
    }),
  );
  assert.equal(result.status, 200);
  const req = new Request(
    sent[0].text.match(
      /https:\/\/shipatoms.com\/api\/newsletter\/confirm\?token=\S+/,
    )[0],
  );
  assert.equal(readSigned(req, "confirm").ref, ref);
  const res = await GET(req);
  assert.equal(
    new URL(res.headers.get("location")!).searchParams.get("share"),
    referral(email),
  );
  assert.equal(sent[1].tags[0].value, ref.split(".")[0]);
  for (const part of ["html", "text"]) {
    assert.ok(sent[1][part].includes(shareUrl(referral(email))));
    assert.ok(sent[1][part].includes(base + "/newsletter/pack"));
  }
});
