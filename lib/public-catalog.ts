import { paperUrl } from "./paper";
import { voiceBySlug } from "./voice";
import { products, software } from "./bench";
import { createHash } from "node:crypto";
import review from "@/data/catalog-review.json";
import research from "@/data/research.json";
import { projects, evidence } from "./catalog";
import { profiles } from "./profiles";
import { sources } from "./source";
import { base } from "./index";
export const verified = "2026-12-26";
export const fields = {
  name: "Project name",
  summary: "Original ShipAtoms profile description",
  category: "Directory category",
  chips: "Chip labels, joined with a vertical bar in CSV",
  repository: "Public GitHub URL",
  project: "ShipAtoms record URL",
  revision: "Pinned source commit",
  license:
    "License label or Not stated. Mixed labels apply only to the named files or components. See the project page for pinned evidence.",
  licenseUrl: "Additional review only · pinned license",
  designUrl: "Additional review only · pinned design example",
  designChecked: "Additional review only · date checked (YYYY-MM-DD)",
};
const checked = new Map(Object.entries(review));
export const rows = projects.flatMap((p) => {
  const s = sources[p.slug],
    summary = profiles[p.slug]?.tagline || voiceBySlug.get(p.slug)?.summary;
  if (
    !s ||
    s.repo !== p.repo ||
    !summary ||
    p.url !== "https://github.com/" + s.repo ||
    !/^[\w.-]+\/[\w.-]+$/.test(s.repo) ||
    !/^[a-f0-9]{40}$/.test(s.sha)
  )
    return [];
  const proof = evidence[p.slug],
    record = checked.get(p.slug);
  const deep =
    record &&
    record[0] === p.repo &&
    record[1] === s.sha &&
    record[2] === p.license &&
    proof?.commit === s.sha &&
    proof.license === record[3] &&
    proof.files[0] === record[4];
  const link = (path: string) =>
    p.url +
    "/blob/" +
    s.sha +
    "/" +
    path.split("/").map(encodeURIComponent).join("/");
  return [
    {
      name: p.name,
      summary,
      category: p.category,
      chips: p.chips,
      repository: p.url,
      project: base + "/projects/" + p.slug,
      revision: s.sha,
      license:
        !p.license ||
        /^(unknown|none listed|no license(?: identified)?|none)$/i.test(
          p.license,
        )
          ? "Not stated"
          : p.license,
      licenseUrl: deep ? link(proof.license) : "",
      designUrl: deep ? link(proof.files[0]) : "",
      designChecked: deep ? verified : "",
    },
  ];
});
export const studies = research.map(
  ({
    slug,
    title,
    authors,
    date,
    paper,
    kind,
    topic,
    summary,
    code,
    dataset,
    paperLicense,
    codeLicense,
    dataLicense,
    verified,
  }) => ({
    title,
    authors,
    date,
    paper: paperUrl(paper),
    kind,
    topic,
    summary,
    code,
    dataset,
    paperLicense,
    codeLicense,
    dataLicense,
    verified,
    entry: base + "/research/" + slug,
  }),
);

function downloads(name: string, records: Record<string, unknown>[]) {
  const keys = Object.keys(records[0]);
  const csv =
    [
      keys.join(","),
      ...records.map((r) =>
        keys
          .map((k) => {
            const v = r[k],
              value =
                typeof v === "string"
                  ? v
                  : Array.isArray(v) && v.every((x) => typeof x === "string")
                    ? v.join(" | ")
                    : JSON.stringify(v);
            if (/^\s*[=+@-]/.test(value))
              throw Error("Unsafe spreadsheet value in " + k);
            return '"' + value.replaceAll('"', '""') + '"';
          })
          .join(","),
      ),
    ].join("\r\n") + "\r\n";
  return [
    {
      file: name + ".json",
      type: "application/json",
      body: JSON.stringify(records, null, 2) + "\n",
    },
    { file: name + ".csv", type: "text/csv", body: csv },
  ].map((f) => ({
    ...f,
    count: records.length,
    sha: createHash("sha256").update(f.body).digest("hex"),
  }));
}
import { items, related } from "./unified";
export const files = [
  ...downloads(
    "unified",
    items.map(({ href, device, chip, topic, brand, license, type }) => ({
      url: base + href,
      type,
      device,
      chip,
      topic,
      brand,
      license,
      related: related(href).map((r) => base + r.href),
    })),
  ),
  ...downloads("products", products),
  ...downloads("software", software),
  ...downloads("catalog", rows),
  ...downloads("research", studies),
];
