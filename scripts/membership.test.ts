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
  assert.throws(() => budget({ other: "界".repeat(2200) }), /Storage/);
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
