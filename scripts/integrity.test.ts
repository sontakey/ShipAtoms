import test from "node:test";
import assert from "node:assert/strict";
import registry from "../data/3d-models-registry.json";
import { verify, shoppingErrors } from "./verify-integrity.mjs";

test("live tree passes both integrity gates", () =>
  assert.deepEqual(verify(), []));
test("rejects unregistered meshes and procedural products", () => {
  const errors = verify(registry, {
    "components/Example.tsx":
      'import * as T from "three"; load("/fake.glb"); new T.BoxGeometry()',
  });
  for (const reason of [
    "unregistered model",
    "unregistered Three.js",
    "procedural product",
  ])
    assert.ok(
      errors.some((e: string) => e.includes(reason)),
      reason,
    );
});
test("rejects incomplete verification or swapped evidence", () => {
  const broken = structuredClone(registry);
  const model = broken.find((m) => m.kind === "product")!;
  model.verification!.status = "pending";
  model.officialReferenceUrls = [];
  model.sha256 = "changed";
  model.verification!.referenceImagePath = "missing.png";
  const errors = verify(broken).join("\n");
  for (const reason of [
    "unverified",
    "officialReferenceUrls",
    "assetPath",
    "referenceImagePath",
  ])
    assert.ok(errors.includes(reason), reason);
  const single = structuredClone(registry);
  single.find((m) => m.kind === "product")!.verification!.anglesChecked = 1;
  assert.match(verify(single).join("\n"), /two angles/);
});
test("rejects shopping language, navigation and nested prices", () => {
  for (const input of [
    "<a>Visit store · $399</a>",
    "<a>Store</a>",
    '<a href="#store">Go</a>',
    '{label: "Store"}',
    '<Link href="/">Inspect <span>$399</span></Link>',
    "<button>Buy now</button>",
    "<a>Shop now</a>",
    "<button>Add to cart</button>",
  ])
    assert.ok(shoppingErrors(input).length, input);
  assert.deepEqual(shoppingErrors("<a>Read guide</a><p>Budget $130</p>"), []);
});
