import { curated } from "./examples";
import { buildPlan, part, type Asset, type Part } from "./plan";

export class PlannerError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export function repository(input: unknown) {
  if (typeof input === "string" && input.length <= 200) {
    const match =
      /^(?:https:\/\/github\.com\/)?([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9_.-]{1,100})\/?$/i.exec(
        input.trim(),
      );
    const name = match?.[2].replace(/\.git$/i, "");
    if (match && name && !/^\.+$/.test(name)) return match[1] + "/" + name;
  }
  throw new PlannerError(
    "Enter owner/repo or a public https://github.com/owner/repo URL.",
  );
}
export async function bounded(
  body: ReadableStream<Uint8Array> | null,
  max: number,
) {
  if (!body) throw new PlannerError("Empty response.");
  const reader = body.getReader(),
    decoder = new TextDecoder();
  let output = "",
    size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return output + decoder.decode();
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      throw new PlannerError(
        "Data exceeds the planner size limit. Try a smaller repository.",
        413,
      );
    }
    output += decoder.decode(value, { stream: true });
  }
}
const types: [Asset["kind"], RegExp][] = [
  ["Print", /\.(stl|3mf|obj)$/i],
  ["CAD", /\.(step|stp|f3d|scad|fcstd|dxf|iges|3dm)$/i],
  ["PCB", /\.(kicad_pcb|brd|pcbdoc)$/i],
  ["Schematic", /\.(kicad_sch|sch|schdoc)$|schematic[^/]*\.pdf$/i],
  ["Gerber", /\.(gbr|gbl|gtl|gbo|gto|gko|gts|gbs|gm1|ger)$|gerber[^/]*\.zip$/i],
  ["Drill", /\.(drl|xln)$/i],
  ["Placement", /\.(pos|pnp)$|(?:cpl|pick.and.place|placement)[^/]*\.csv$/i],
  [
    "BOM",
    /(?:^|[^a-z])(?:bom|bill.of.materials)(?:[^a-z][^/]*)?\.(csv|tsv|xlsx?|md|txt)$/i,
  ],
  ["Wiring", /(?:wiring|pinout)[^/]*\.(png|jpe?g|pdf|svg|md)$/i],
  ["Assembly", /assembly[^/]*\.(md|pdf)$/i],
  [
    "Firmware",
    /\.ino$|(?:^|\/)(?:platformio\.ini|main\.(?:cpp|c|py|rs)|sdkconfig\.defaults)$|esphome\/.*\.ya?ml$/i,
  ],
];
// Compare complete path segments so that e.g. "LibraryClock" is still a project.
// Keep top-level examples as a fallback for repos that ship only demo sketches.
const dependency =
  /(?:^|\/)(?:lib|libs|libraries|vendor|vendors|third[._ -]?party|3rd[._ -]?party|deps|dependencies|node_modules|libdeps|managed_components|external|extern|\.pio)\//i;
const demo = /(?:^|\/)(?:examples?|samples?|demos?|tests?)\//i;
const hash = /^[0-9a-f]{40}$/;
const unsafe =
  /[\p{Cc}\p{Cf}\p{Cs}\p{Extended_Pictographic}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u20E3]/u;
type Entry = {
  path: string;
  sha: string;
  size: number;
  mode: string;
  type: string;
};

// Only literal, column-aligned records. Never evaluate expressions or render Markdown.
function extract(text: string, path: string) {
  const csv = /\.csv$/i.test(path),
    lines = text.split(/\r?\n/);
  const cells = (row: string) =>
    (csv ? row : row.trim().replace(/^\||\|$/g, ""))
      .split(csv ? "," : "|")
      .map((c) => c.trim().replace(/^"(.*)"$/, "$1"));
  const parts: Part[] = [];
  for (let i = 0; i < lines.length && parts.length < 50; i++) {
    if (lines[i].length > 1024 || (!csv && !lines[i].includes("|"))) continue;
    const header = cells(lines[i]);
    const name = header.findIndex((c) =>
      /^(part|component|description|item|part name|mpn|manufacturer part number)$/i.test(
        c,
      ),
    );
    const qty = header.findIndex((c) => /^(qty|quantity|count)$/i.test(c));
    if (name < 0 || (qty < 0 && header.length < 2)) continue;
    if (!csv && !/^\s*\|?\s*:?-{2,}/.test(lines[i + 1] ?? "")) continue;
    for (
      i += csv ? 1 : 2;
      i < lines.length && lines[i] && parts.length < 50;
      i++
    ) {
      const row = lines[i];
      if (
        row.length > 1024 ||
        unsafe.test(row.replaceAll("\t", " ")) ||
        row.includes('""')
      )
        continue;
      const fields = cells(row),
        label = fields[name];
      if (
        fields.length !== header.length ||
        !label ||
        unsafe.test(label) ||
        label.length > 120 ||
        /[<>\[\]"=]/.test(label)
      )
        continue;
      parts.push(
        part(
          label,
          String(i + 1),
          /^\d{1,6}$/.test(fields[qty]) ? Number(fields[qty]) : null,
          path,
        ),
      );
    }
    if (parts.length) break;
  }
  return parts;
}

export async function inspect(input: unknown, request = fetch) {
  const repo = repository(input),
    pinned = curated(repo);
  if (pinned) return pinned;
  const signal = AbortSignal.timeout(18000);
  let budget = 5;
  async function get(endpoint: string, max: number) {
    if (--budget < 0)
      throw new PlannerError("GitHub request budget exhausted.", 502);
    const res = await request(
      "https://api.github.com/repos/" + repo + "/" + endpoint,
      {
        signal,
        redirect: "manual",
        cache: "no-store",
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "ShipAtoms-build-planner",
        },
      },
    );
    if (!res.ok) {
      await res.body?.cancel();
      if ([403, 429].includes(res.status))
        throw new PlannerError(
          "GitHub limited access. Try again later or choose a reviewed project.",
          429,
        );
      if ([401, 404].includes(res.status))
        throw new PlannerError(
          "Repository unavailable. Check the spelling and make sure it is public.",
          404,
        );
      if (res.status === 409)
        throw new PlannerError("This repository appears to be empty.", 422);
      if (res.status >= 300 && res.status < 400)
        throw new PlannerError(
          "Redirect refused. Use the repository’s current GitHub name.",
          422,
        );
      throw new PlannerError(
        "GitHub could not return this revision. Try again later.",
        502,
      );
    }
    return JSON.parse(await bounded(res.body, max));
  }
  try {
    const [head] = await get("commits?per_page=1", 1_000_000);
    const commit = head.sha,
      tree = head.commit?.tree?.sha;
    if (
      typeof commit !== "string" ||
      typeof tree !== "string" ||
      !hash.test(commit) ||
      !hash.test(tree)
    )
      throw new Error();
    const result = await get("git/trees/" + tree + "?recursive=1", 4_000_000);
    if (!Array.isArray(result.tree)) throw new Error();
    const issues: string[] = [];
    if (result.tree.some((e: Entry) => e.type === "commit"))
      issues.push(
        "Submodules were not scanned. Check their contents and licenses separately.",
      );
    const partialTree =
      result.truncated !== false || result.tree.length > 12000;
    const entries: Entry[] = result.tree
      .slice(0, 12000)
      .filter(
        (e: Entry) =>
          e.type === "blob" &&
          /^100(644|755)$/.test(e.mode) &&
          typeof e.path === "string" &&
          e.path.length <= 350 &&
          !unsafe.test(e.path) &&
          !e.path.split("/").some((x) => !x || x === "." || x === "..") &&
          typeof e.sha === "string" &&
          hash.test(e.sha),
      );
    const files: Asset[] = [];
    const sketches: Asset[] = [];
    let skipped = 0;
    for (const { path } of entries) {
      const kind = types.find(([, rule]) => rule.test(path))?.[0];
      if (!kind) continue;
      if (dependency.test(path)) {
        skipped++;
        continue;
      }
      if (kind === "Firmware" && demo.test(path)) sketches.push({ path, kind });
      else files.push({ path, kind });
    }
    // Keep example sketches only if there is no better firmware entry point.
    if (files.some((f) => f.kind === "Firmware")) skipped += sketches.length;
    else files.push(...sketches);
    if (skipped)
      issues.push(
        "Excluded " +
          skipped +
          " matches in likely dependency or sample folders. Review those folders separately if needed.",
      );
    async function read(e?: Entry) {
      if (!e) return "";
      if (e.size <= 96000) {
        const blob = await get("git/blobs/" + e.sha, 160000);
        if (blob.encoding === "base64" && typeof blob.content === "string") {
          const text = Buffer.from(blob.content, "base64").toString("utf8");
          if (!text.includes("\0")) return text;
        }
      }
      issues.push(
        "Skipped a large or binary document. Review " + e.path + " directly.",
      );
      return "";
    }
    const licenses = entries.filter((e) =>
      /^(licen[cs]e|copying)([._-][^/]*)?$/i.test(e.path),
    );
    const doc = entries.find((e) => /^readme(\.md|\.txt)?$/i.test(e.path));
    const bomPath = files.find(
      (f) => f.kind === "BOM" && /\.(csv|md)$/i.test(f.path),
    )?.path;
    const bom = entries.find((e) => e.path === bomPath);
    const [terms, readme, table] = await Promise.all([
      read(licenses[0]),
      read(doc),
      read(bom),
    ]);
    const nc =
      /non[- ]?commercial|cc[- ]by[- ](?:\w+[- ])?nc\b|no commercial use|personal use only|commercial use (?:is )?(?:not|prohibited)/i.test(
        terms + "\n" + readme,
      );
    const name = nc
      ? "Possible noncommercial terms"
      : !licenses.length
        ? partialTree
          ? "Unknown license (partial tree)"
          : "No root license identified"
        : licenses.length > 1
          ? "Multiple licenses"
          : /MIT License/i.test(terms) &&
              terms.includes("Permission is hereby granted")
            ? "MIT (detected)"
            : /Apache License\s+Version 2\.0/i.test(terms)
              ? "Apache-2.0 (detected)"
              : /GNU GENERAL PUBLIC LICENSE\s+Version 3/i.test(terms)
                ? "GPL-3.0 (detected)"
                : "Unclear license";
    issues.push(
      nc
        ? "Potential noncommercial restriction. Stop and check permission before commercial use."
        : "License scope unverified. Resolve all permissions before reuse or distribution.",
    );
    const parts = bom ? extract(table, bom.path) : [];
    if (!parts.length && doc) parts.push(...extract(readme, doc.path));
    if (parts.length)
      issues.push(
        "Candidate parts only. Check quantities, variants and omitted rows against the original table.",
      );
    const hardwareLine = readme
      .split(/\r?\n/)
      .findIndex((line) =>
        /^#{1,6}\s+.*\b(hardware|bill of materials|parts list|required components)\b/i.test(
          line,
        ),
      );
    const esp =
      /esp32/i.test(repo + " " + readme) ||
      entries.some((e) => /esp32/i.test(e.path));
    if (!esp)
      issues.push(
        "No clear ESP32 reference found. Confirm the platform before building.",
      );
    return buildPlan(
      {
        repo,
        commit,
        title: repo.split("/")[1],
        variant:
          "Public GitHub import. File types are inferred from names. Check every source before building.",
        platform: esp ? "ESP32 reference found" : "Unknown platform",
        reviewed: false,
        parts,
        files,
        ...(doc && hardwareLine >= 0
          ? {
              hardwareGuide: { path: doc.path, line: String(hardwareLine + 1) },
            }
          : {}),
        issues,
        license: {
          name,
          path: licenses[0]?.path,
          credit: repo + " contributors",
          notes:
            "Automated screen only. Check the pinned revision for per-file terms, notices and third-party assets.",
        },
      },
      partialTree,
    );
  } catch (e) {
    if (e instanceof PlannerError) throw e;
    throw new PlannerError(
      signal.aborted
        ? "GitHub timed out. Try again later."
        : "Unable to read GitHub data. Retry in a moment.",
      502,
    );
  }
}
