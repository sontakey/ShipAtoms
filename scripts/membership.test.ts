import test from "node:test";
import assert from "node:assert/strict";
import { memberMode } from "../lib/member-mode";
import {
  emptyMember,
  changeMember,
  budget,
  verifiedEmail,
} from "../lib/member-data";
import { catalog, feed } from "../lib/member-server";
import { guides } from "../lib/discoveries";
import { encodeDesign, parseDesign } from "../lib/pcb-art-studio/share";
import { StripeStore } from "../lib/checkout/stripe-store";
import type Stripe from "stripe";
const demo = { SHIPATOMS_MEMBERSHIP_DEMO_USER: "test" };
test("Clerk requires both keys and demo is local only", () => {
  for (const env of [
    {},
    { CLERK_SECRET_KEY: "s" },
    { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "p" },
    { ...demo, NODE_ENV: "production" },
    { ...demo, VERCEL: "1" },
    { ...demo, VERCEL_ENV: "preview" },
  ])
    assert.equal(memberMode(env), "off");
  assert.equal(memberMode(demo), "demo");
  assert.equal(
    memberMode({
      ...demo,
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "p",
      CLERK_SECRET_KEY: "s",
    }),
    "clerk",
  );
});
test("orders require a verified address", async () => {
  assert.equal(verifiedEmail(null), "");
  assert.equal(
    verifiedEmail({
      emailAddress: "a@example.com",
      verification: { status: "unverified" },
    }),
    "",
  );
  assert.equal(
    verifiedEmail({
      emailAddress: " A@Example.com ",
      verification: { status: "verified" },
    }),
    "a@example.com",
  );
  const guest = new StripeStore({
    checkout: {
      sessions: {
        list: () => [
          {
            created: 1700000000,
            payment_status: "paid",
            metadata: {
              source: "shipatoms-pcb-art",
              order_id: "guest",
              tracking: "123",
              carrier: "UPS",
              status: "shipped",
            },
            customer_details: { email: "A@example.com", name: "Private" },
          },
        ],
      },
    },
  } as unknown as Stripe);
  assert.deepEqual(await guest.memberOrders("a@example.com"), [
    {
      id: "guest",
      status: "shipped",
      shipment: { tracking: "123", carrier: "UPS", shippedAt: "" },
      createdAt: new Date(1700000000000).toISOString(),
    },
  ]);
  const store = new StripeStore({
    checkout: {
      sessions: {
        list: () => [
          {
            payment_status: "paid",
            metadata: { source: "other" },
            customer_details: { email: "a@example.com" },
          },
          {
            payment_status: "paid",
            metadata: { source: "shipatoms-pcb-art" },
            customer_details: { email: "b@example.com" },
          },
        ],
      },
    },
  } as unknown as Stripe);
  assert.deepEqual(await store.memberOrders("a@example.com"), []);
  assert.deepEqual(await store.memberOrders(""), []);
});
const devices = new Set(Array.from({ length: 21 }, (_, i) => String(i)));
const change = (
  m: ReturnType<typeof emptyMember>,
  kind: string,
  value: string,
) => changeMember(m, { kind, value }, new Set(catalog.keys()), devices);
test("designs use reversible studio links, deduplicate and delete", () => {
  const code = encodeDesign({ ...parseDesign("v20"), title: "My PCB" });
  const m = change(emptyMember(), "design", code);
  assert.equal(m.designs[0].name, "My PCB");
  assert.equal(change(m, "design", code).designs.length, 1);
  assert.deepEqual(change(m, "delete", code).designs, []);
  assert.throws(() => change(m, "design", "../../"));
  assert.throws(() => change(m, "design", "x".repeat(4097)));
});
test("catalog includes discovery pages and feed uses newest matching pushes", () => {
  const slug = "d:" + guides[0].href.split("/")[2];
  assert.equal(catalog.get(slug)?.href, guides[0].href);
  const m = change(emptyMember(), "project", slug);
  assert.equal(change(m, "project", slug).projects.length, 1);
  assert.deepEqual(change(m, "remove", slug).projects, []);
  assert.deepEqual(feed([]), []);
  const rows = feed(["arduino"]);
  assert.ok(
    rows.length && rows.every((r, i) => !i || r.pushed <= rows[i - 1].pushed),
  );
});
test("caps apply independently and count UTF-8 bytes", () => {
  let m = emptyMember();
  for (const id of devices) {
    if (id === "20") assert.throws(() => change(m, "follow", id), /Limit/);
    else m = change(m, "follow", id);
  }
  assert.equal(change(m, "follow", "0").follows.length, 19);
  m = emptyMember();
  for (const slug of [...catalog.keys()].slice(0, 50))
    m = change(m, "project", slug);
  assert.throws(() => change(m, "project", [...catalog.keys()][50]), /Limit/);
  m = emptyMember();
  for (let i = 0; i < 25; i++)
    m = change(
      m,
      "design",
      encodeDesign({ ...parseDesign("v20"), title: String(i) }),
    );
  assert.throws(() => change(m, "design", "v21"), /Limit/);
  assert.throws(() => budget({ other: "界".repeat(2400) }), /Storage/);
});
test("reject unexpected writes and keep email consent separate", () => {
  const m = emptyMember();
  for (const [kind, value] of [
    ["project", "bad"],
    ["follow", "bad"],
    ["preference", "newsletterOptIn"],
    ["__proto__", "x"],
    ["newsletter", "false"],
  ])
    assert.throws(() => change(m, kind, value));
  const next = change(m, "preference", "pcbArtDrops");
  assert.equal(next.preferences.pcbArtDrops, true);
  assert.equal(next.preferences.newsletterOptIn, false);
  assert.equal(
    change(next, "newsletter", "requested").preferences.newsletterOptIn,
    true,
  );
  assert.deepEqual(m, emptyMember());
});

import { memberLimits } from "../lib/member-data";
import {
  invalidReturn,
  safeReturn,
  sameOriginJson,
  saveError,
} from "../lib/member-security";
import { POST } from "../app/api/account/route";

test("only local return paths survive the auth redirect", () => {
  for (const path of [
    "/",
    "/account",
    "/projects/ruvnet--ruview",
    "/account?tab=devices#devices",
  ])
    assert.ok(safeReturn(path));
  for (const path of [
    "",
    "//evil.com",
    "https://evil.com",
    "http://shipatoms.com",
    "\\evil.com",
    "/\\evil.com",
    "/%2fevil.com",
    "/a/..//evil.com",
    "/\tevil",
    "/account\r\n",
    "javascript:alert(1)",
    "/sign-in?redirect_url=//evil.com",
  ]) {
    assert.ok(invalidReturn(new URLSearchParams({ redirect_url: path })), path);
  }
  assert.ok(
    invalidReturn(
      new URLSearchParams(
        "redirect_url=%2Faccount&redirect_url=%2F%2Fevil.com",
      ),
    ),
  );
  assert.ok(
    invalidReturn(new URLSearchParams("redirect_url=%2F%252Fevil.com")),
  );
  assert.equal(invalidReturn(new URLSearchParams()), false);
});
const origin = "https://shipatoms.com";
function request(method: string, headers: Record<string, string>) {
  return new Request(origin + "/api/account", {
    method,
    headers: {
      host: "shipatoms.com",
      "content-type": "application/json",
      ...headers,
    },
    body: "{}",
  });
}
test("every mutation requires matching origin or referer plus JSON", async () => {
  for (const method of ["POST", "PATCH", "DELETE"]) {
    assert.ok(sameOriginJson(request(method, { origin })));
    assert.ok(
      sameOriginJson(
        request(method, {
          referer: origin + "/account",
          "content-type": "application/json; charset=utf-8",
        }),
      ),
    );
    const bad: Record<string, string>[] = [
      {},
      { origin: "null" },
      { origin: "http://shipatoms.com" },
      { origin: origin + ".example" },
      { origin: "https://example.org", referer: origin },
      { origin, referer: "https://evil.com" },
      { referer: "broken" },
      { origin, "content-type": "text/plain" },
      { origin, "content-type": "application/jsonp" },
    ];
    for (const headers of bad) {
      assert.equal(sameOriginJson(request(method, headers)), false);
      if (method === "POST")
        assert.equal((await POST(request(method, headers))).status, 403);
    }
  }
});
test("full item counts fit with short fields, worst-case content is rejected before persistence", async () => {
  const m = emptyMember();
  const slugs = [...catalog.keys()].sort((a, b) => a.length - b.length);
  const savedAt = 1798934400000;
  m.projects = slugs.slice(0, 50).map((slug) => ({ slug, savedAt }));
  m.follows = Array.from({ length: 20 }, (_, i) => "board-" + i);
  m.designs = Array.from({ length: 25 }, (_, i) => ({
    name: "PCB",
    code: encodeDesign({ ...parseDesign("v20"), title: String(i) }),
    savedAt,
  }));
  budget({ shipatoms: m });
  const bytes = (value: unknown) =>
    Buffer.byteLength(JSON.stringify(value), "utf8");
  assert.ok(bytes({ shipatoms: m }) <= 7000);
  const worst = structuredClone(m);
  worst.follows = worst.follows.map(() => "x".repeat(memberLimits.platform));
  worst.projects = worst.projects.map(() => ({
    slug: "x".repeat(memberLimits.slug),
    savedAt,
  }));
  worst.designs = worst.designs.map(() => ({
    code: "x".repeat(memberLimits.code),
    name: "界".repeat(26),
    savedAt,
  }));
  assert.ok(bytes({ shipatoms: worst }) > 8192);
  assert.throws(() => budget({ shipatoms: worst }), /Storage full/);
  const start = emptyMember();
  start.designs = [{ code: "v20", name: "x", savedAt }];
  const spare = memberLimits.bytes - bytes({ shipatoms: start });
  start.designs[0].code += "x".repeat(Math.floor(spare / 2));
  start.designs.push({ code: "v21", name: "Test", savedAt });
  start.designs[1].code += "x".repeat(
    memberLimits.bytes - bytes({ shipatoms: start }),
  );
  assert.equal(bytes({ shipatoms: start }), 7000);
  budget({ shipatoms: start });
  let error: unknown;
  try {
    change(start, "project", slugs[0]);
  } catch (e) {
    error = e;
  }
  const result = saveError(error);
  assert.equal(result.status, 400);
  assert.match((await result.json()).message, /Storage full/);
  assert.deepEqual(start.projects, []);
  const metadata = {
    privateMetadata: { shipatoms: start, other: "" },
    publicMetadata: {},
    unsafeMetadata: {},
  };
  metadata.privateMetadata.other = "x".repeat(8192 - bytes(metadata));
  budget(metadata, 8192);
  metadata.privateMetadata.other += "x";
  assert.throws(() => budget(metadata, 8192), /Storage full/);
});
test("server limits individual fields in UTF-8, including names and JSON escapes", () => {
  const long = "界".repeat(33);
  assert.throws(
    () =>
      changeMember(
        emptyMember(),
        { kind: "project", value: long },
        new Set([long]),
        devices,
      ),
    /Limit reached/,
  );
  assert.throws(
    () =>
      changeMember(
        emptyMember(),
        { kind: "follow", value: long },
        new Set(),
        new Set([long]),
      ),
    /Limit reached/,
  );
  const m = changeMember(
    emptyMember(),
    { kind: "design", value: "u-" + "a".repeat(22) },
    new Set(),
    devices,
    "界".repeat(60),
  );
  assert.ok(Buffer.byteLength(m.designs[0].name) <= 80);
  assert.throws(() => budget({ s: "\u0000".repeat(1200) }), /Storage full/);
  assert.ok(
    [...catalog.keys()].every(
      (slug) => Buffer.byteLength(slug) <= memberLimits.slug,
    ),
  );
});
test("unverified and missing addresses cannot start a Stripe lookup", async () => {
  const store = new StripeStore({
    checkout: {
      sessions: { list: () => assert.fail("unexpected Stripe call") },
    },
  } as unknown as Stripe);
  for (const status of [
    "unverified",
    "failed",
    "expired",
    "missing_requirements",
  ]) {
    assert.deepEqual(
      await store.memberOrders(
        verifiedEmail({
          emailAddress: "member@example.com",
          verification: { status },
        }),
      ),
      [],
    );
  }
  assert.deepEqual(await store.memberOrders(verifiedEmail(null)), []);
});
test("device updates use readable titles and board metadata", () => {
  for (const p of feed(["arduino", "raspberry-pi"])) {
    const item = catalog.get(p.slug)!;
    assert.ok(item.name.includes(" ") && item.name !== p.name);
    assert.ok(item.tag);
  }
});
