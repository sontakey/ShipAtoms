import test from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { plans } from "../lib/planner/examples";
import { source } from "../lib/planner/plan";
import { inspect, repository, bounded } from "../lib/planner/github";
import { buildPackage } from "../lib/planner/package";
import { POST } from "../app/api/build-plan/route";

test("reviewed projects use pinned sources offline and never claim a hardware test", async () => {
  assert.equal(plans.length, 4);
  for (const plan of plans) {
    assert.equal(await inspect(plan.repo, async () => assert.fail()), plan);
    assert.match(plan.commit, /^[a-f0-9]{40}$/);
    assert.ok(plan.parts.length && plan.files.length && plan.license.path);
    assert.equal(plan.verification.physicalBuild, "Not tested");
    assert.equal(plan.verification.electricalRules, "Not run");
    assert.equal(plan.verification.designRules, "Not run");
    for (const p of plan.parts) {
      assert.equal(p.price, null);
      assert.equal(p.stock, null);
      assert.ok(source(plan, p.source, p.lines).includes(plan.commit + "/"));
    }
    const files = unzipSync(buildPackage(plan));
    assert.deepEqual(Object.keys(files).sort(), [
      "ATTRIBUTION.txt",
      "README.txt",
      "files.csv",
      "parts.csv",
      "plan.json",
    ]);
    assert.deepEqual(JSON.parse(strFromU8(files["plan.json"])), plan);
    for (const key of ["files.csv", "parts.csv", "ATTRIBUTION.txt"])
      assert.ok(strFromU8(files[key]).includes(plan.commit));
    assert.ok(
      strFromU8(files["ATTRIBUTION.txt"]).includes(plan.license.credit),
    );
  }
});

test("accept only literal GitHub repository roots", async () => {
  assert.equal(
    repository("https://github.com/test-user/some.repo.git/"),
    "test-user/some.repo",
  );
  for (const s of [
    "https://github.com.evil.org/a/b",
    "http://github.com/x/y",
    "https://github.com@localhost/a/b",
    "//169.254.169.254/x",
    "a/..",
    "a/..git",
    "a/%2e%2e",
    "a/b/extra",
    "a/b?evil",
    "a/b#secret",
    "x/abc\\def",
    "a/\u0000",
    "x/" + "x".repeat(201),
    null,
  ]) {
    await assert.rejects(
      inspect(s, async () => assert.fail()),
      /Enter owner/,
    );
  }
});
test("reject redirects, private and empty repos, rate limits and oversized responses", async () => {
  for (const [status, code] of [
    [301, 422],
    [404, 404],
    [401, 404],
    [409, 422],
    [403, 429],
    [429, 429],
    [500, 502],
  ]) {
    let calls = 0;
    await assert.rejects(
      inspect("a/b", async (url, init) => {
        calls++;
        assert.equal(init?.redirect, "manual");
        return new Response(null, {
          status,
          headers: { Location: "http://localhost" },
        });
      }),
      { status: code },
    );
    assert.equal(calls, 1);
  }
  await assert.rejects(bounded(new Response("abcd").body, 3), { status: 413 });
  await assert.rejects(
    inspect("a/b", async () => new Response("0".repeat(1000001))),
    { status: 413 },
  );
});
test("API rejects large input and incorrect content type", async () => {
  for (const [body, type, status] of [
    ["a".repeat(1025), "application/json", 413],
    ["{}", "text/plain", 415],
    ["bad", "application/json", 400],
  ] as const) {
    assert.equal(
      (
        await POST(
          new Request("http://localhost", {
            method: "POST",
            headers: { "content-type": type },
            body,
          }),
        )
      ).status,
      status,
    );
  }
});

function fixture(docs: Record<string, string>, truncated = false) {
  const tree = Object.keys(docs).map((path, i) => ({
    path,
    sha: String(i + 1).padStart(40, "0"),
    mode: "100644",
    type: "blob",
    size: docs[path].length,
  }));
  let calls = 0;
  return inspect("maker/project", async (url) => {
    assert.ok(++calls <= 5);
    const root = "https://api.github.com/repos/maker/project/";
    const endpoint = String(url).slice(root.length);
    assert.ok(String(url).startsWith(root));
    if (endpoint === "commits?per_page=1")
      return Response.json([
        {
          sha: "a".repeat(40),
          commit: { tree: { sha: "b".repeat(40) } },
        },
      ]);
    if (endpoint === "git/trees/" + "b".repeat(40) + "?recursive=1")
      return Response.json({ tree, truncated });
    const path = tree.find((x) => "git/blobs/" + x.sha === endpoint)!.path;
    return Response.json({
      encoding: "base64",
      content: Buffer.from(docs[path]).toString("base64"),
    });
  });
}
test("HoloCubic layout keeps late enclosure files and project firmware ahead of library examples", async () => {
  const docs: Record<string, string> = {};
  for (const version of ["Ironman", "Naive"]) {
    for (const board of ["ExtendBoard", "MainBoard"]) {
      const root =
        "1.Hardware/" + version + " Version/HoloCubic-Assembled/" + board + "/";
      docs[root + board + ".PcbDoc"] = "";
      docs[root + "Main.SchDoc"] = "";
    }
  }
  for (const root of [
    "2.Firmware/HoloCubic-fw/lib",
    "2.Firmware/Libraries",
    "vendor",
    "third_party",
  ]) {
    for (let i = 0; i < 45; i++)
      docs[root + "/FastLED/examples/demo" + i + ".ino"] = "";
    docs[root + "/BOM.csv"] = "Part,Qty\nWrong,1";
  }
  docs["2.Firmware/HoloCubic-fw/src/main.cpp"] = "";
  docs["4.3D Model/Naive Version/Upper.step"] = "";
  docs["4.3D Model/Metal Version/holo.3dm"] = "";
  docs["4.3D Model/Ironman Version/part1.stl"] = "";
  const p = await fixture(docs);
  assert.equal(p.files.length, 12);
  assert.deepEqual(p.inventory.kinds, [
    "PCB",
    "Schematic",
    "Print",
    "CAD",
    "Firmware",
  ]);
  assert.equal(
    p.files.filter((f) => f.kind === "Firmware")[0].path,
    "2.Firmware/HoloCubic-fw/src/main.cpp",
  );
  assert.equal(p.parts.length, 0);
  assert.doesNotMatch(p.missing.join(" "), /No enclosure|No firmware/);
  const csv = strFromU8(unzipSync(buildPackage(p))["files.csv"]);
  assert.match(csv, /4.3D%20Model\/Naive%20Version\/Upper.step/);
  assert.doesNotMatch(csv, /FastLED/);
});

test("inventory cap preserves every project file type and readiness uses the full scan", async () => {
  const docs: Record<string, string> = {};
  for (let i = 0; i < 120; i++) {
    docs["firmware/" + i + ".ino"] = "";
    docs["layers/" + i + ".gbr"] = "";
  }
  for (const path of [
    "board.kicad_pcb",
    "holes.drl",
    "assembly.pos",
    "housing.stl",
    "case.step",
    "board.kicad_sch",
  ])
    docs[path] = "";
  docs["assembly-BOM.csv"] = "Part,Qty\nDisplay,1";
  const p = await fixture(docs);
  assert.equal(p.files.length, 80);
  assert.equal(p.inventory.matched, 247);
  assert.equal(p.inventory.partialTree, false);
  assert.equal(p.parts[0].name, "Display");
  assert.deepEqual(
    new Set(p.files.map((f) => f.kind)),
    new Set([
      "PCB",
      "Schematic",
      "BOM",
      "Placement",
      "Drill",
      "Gerber",
      "CAD",
      "Print",
      "Firmware",
    ]),
  );
  assert.doesNotMatch(
    p.missing.join(" "),
    /No enclosure|No firmware|Incomplete PCB/,
  );
  assert.match(p.missing.join(" "), /80 of 247/);
});
test("GitHub truncation and local scan limits do not imply absence", async () => {
  const many = Object.fromEntries(
    Array.from({ length: 12000 }, (_, i) => ["src/" + i + ".h", ""]),
  );
  for (const p of [
    await fixture({ "board.kicad_pcb": "" }, true),
    await fixture({ ...many, "late.stl": "" }),
  ]) {
    assert.equal(p.inventory.partialTree, true);
    assert.match(p.missing.join(" "), /Partial tree/);
    assert.doesNotMatch(
      p.missing.join(" "),
      /No enclosure|No board|No firmware|Incomplete PCB/,
    );
    assert.match(p.license.name, /Unknown license/);
  }
});
test("complete firmware-only trees still identify gaps and ignore invalid paths", async () => {
  const p = await fixture({ "main.cpp": "", "../fake.stl": "" });
  assert.equal(p.files.length, 1);
  assert.match(p.missing.join(" "), /No parts list.*No enclosure.*No board/);
  assert.match(p.license.name, /No root license/);
  assert.equal(p.reviewed, false);
});
test("BulletTime surfaces its unfinished assembly data alongside the KiCad and fabrication files", () => {
  const plan = plans.find((p) => p.repo === "BasementCircuits/BulletTime")!;
  assert.equal(plan.commit, "96f432909941769fe61e1c0c0068949eb76a8ed8");
  assert.equal(plan.files.filter((f) => f.path.endsWith(".gbr")).length, 9);
  assert.equal(plan.files.filter((f) => f.kind === "Drill").length, 2);
  assert.ok(plan.files.some((f) => f.path.endsWith(".kicad_pcb")));
  assert.match(
    plan.missing.join(" "),
    /CP2102N-A02.*CP2102N-A01.*Incomplete PCB/,
  );
});
test("candidate BOMs retain evidence, never pricing, and cannot inject spreadsheet formulas", async () => {
  const p = await fixture({
    "README.md": "ESP32",
    LICENSE: "CC BY-NC-SA",
    "bom.csv": "Part,Qty,Price\nDisplay,2,42\n@SUM(A1),?,42",
    "-1.stl": "",
    "board.kicad_pcb": "",
  });
  assert.equal(p.parts[0].quantity, 2);
  assert.equal(p.parts[0].lines, "2");
  assert.equal(p.parts[1].quantity, null);
  assert.equal(p.parts[0].price, null);
  assert.match(p.license.name, /noncommercial/);
  assert.match(p.missing.join(" "), /Incomplete PCB/);
  const files = unzipSync(buildPackage(p));
  assert.ok(strFromU8(files["parts.csv"]).includes("'@SUM"));
  assert.ok(strFromU8(files["files.csv"]).includes("'-1.stl"));
});
test("README tables and unclear license", async () => {
  const p = await fixture({
    "README.md": "| Component | Quantity |\n|---|---|\n| ESP32 | 1 |",
    LICENSE: "Ask the author",
  });
  assert.equal(p.parts[0].name, "ESP32");
  assert.equal(p.parts[0].lines, "3");
  assert.match(p.license.name, /Unclear/);
});

test("hardware prose is linked without implying a complete BOM", async () => {
  const plan = await fixture({
    "README.md": "# ESP32\n## Supported Hardware\nSee variant options.",
    "Licence.txt": "For personal use only.",
  });
  assert.equal(plan.parts.length, 0);
  assert.equal(plan.hardwareGuide?.line, "2");
  assert.match(plan.license.name, /noncommercial/);
  assert.match(
    strFromU8(unzipSync(buildPackage(plan))["README.txt"]),
    /README.md#L2/,
  );
});
test("real MCP stdio handshake, listing, package and input rejection", async () => {
  const client = new Client({ name: "shipatoms-test", version: "1.0.0" });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "scripts/planner-mcp.ts"],
      }),
    );
    const { tools } = await client.listTools();
    assert.equal(tools.length, 2);
    assert.ok(tools.every((t) => t.annotations?.readOnlyHint));
    const call = async (name: string, args = {}) => {
      const result = await client.callTool({ name, arguments: args });
      const content = result.content as { text: string }[];
      return JSON.parse(content[0].text);
    };
    const examples = await call("list_examples");
    const { plan, zipBase64 } = await call("build_plan", {
      repo: examples[0].repo,
      includePackage: true,
    });
    assert.deepEqual(plan, plans[0]);
    assert.ok(unzipSync(Buffer.from(zipBase64, "base64"))["parts.csv"]);
    assert.match(
      (await call("build_plan", { repo: "file:///etc" })).error,
      /Enter owner/,
    );
  } finally {
    await client.close();
  }
});

test("platform projects have pinned sources, authors, artwork and directory entries", async () => {
  const { platforms } = await import("../lib/platforms");
  const { platformsFor } = await import("../lib/membership");
  const { profiles } = await import("../lib/profiles");
  const { projects, projectCard } = await import("../lib/catalog");
  const { sources, accountsBySlug, owner } = await import("../lib/source");
  const { existsSync } = await import("node:fs");
  for (const platform of platforms) {
    for (const slug of platform.existing) {
      assert(
        platformsFor(projects.find((p) => p.slug === slug)!).includes(platform),
      );
    }
    assert(
      platform.boards.every(
        ([, spec, url]) => spec && url.startsWith("https://"),
      ),
    );
  }
  for (const p of projects.filter((p) =>
    platforms.some((x) => x.name === p.category),
  )) {
    const { slug } = p;
    assert(profiles[slug]?.faqs.length, slug);
    assert.match(sources[slug].sha, /^[0-9a-f]{40}$/);
    assert(sources[slug].readme && p.license);
    assert(accountsBySlug.get(owner(p))?.works.includes(p));
    const card = projectCard(p);
    assert(card.platforms?.includes(p.category));
    assert(existsSync("public" + card.img));
  }
});

test("documented plans match exact board labels and source projects", async () => {
  const { builds, reviewedBuild } =
    await import("../lib/planner/platform-builds");
  const { platformsFor } = await import("../lib/membership");
  const { projects } = await import("../lib/catalog");
  for (const plan of builds) {
    const p = projects.find((p) => p.slug === plan.slug)!;
    assert(
      platformsFor(p).some((x) =>
        x.boards.some(([name]) => name === plan.board),
      ),
      plan.title,
    );
    assert(
      plan.parts.length >= 2 &&
        plan.connections.length &&
        plan.setup.length >= 2 &&
        plan.verify.length >= 2,
    );
    assert.equal(reviewedBuild(p.slug, plan.board), plan);
    assert.equal(reviewedBuild(p.slug, plan.board + " Plus"), undefined);
  }
});
