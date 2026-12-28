import raw from "@/data/x-demos.json";
import { index } from "@/lib";
import collections from "@/data/ai-categories.json";

type DemoRecord = Omit<
  (typeof raw)[number],
  "projects" | "categories" | "platforms" | "detail" | "playPosition"
> & {
  projects: string[];
  categories: string[];
  platforms: string[];
  detail?: string;
  playPosition?: string;
};
export type Demo = DemoRecord & {
  resources: { href: string; name: string }[];
};

export function projectResource(slug: string) {
  for (const prefix of ["projects", "discoveries"]) {
    const page = index.get("/" + prefix + "/" + slug);
    if (page) return { href: page.href, name: page.name };
  }
  for (const [group, rows] of Object.entries(collections)) {
    const row = rows.find(
      (r) => r.repo.toLowerCase().replace("/", "--") === slug,
    );
    if (row)
      return { href: "/collections/" + group + "#" + slug, name: row.name };
  }
  throw Error("Unknown demo project " + slug);
}
export function categoryResource(slug: string) {
  for (const prefix of [
    "/collections/",
    "/esp32-projects/",
    "/directory/",
    "/",
  ]) {
    if (
      prefix === "/" &&
      !["esp32-projects", "microduck", "physical-ai", "pcb-tools"].includes(
        slug,
      )
    )
      continue;
    const page = index.get(prefix + slug);
    if (page) return page;
  }
  throw Error("Unknown demo category " + slug);
}
export const demos: Demo[] = raw.map((d) => ({
  ...d,
  resources: d.projects.map(projectResource),
}));
export const options = {
  categories: Object.fromEntries(
    [...new Set(raw.flatMap((d) => d.categories))].map((k) => [
      k,
      k === "body" ? "CAD & enclosures" : categoryResource(k).name,
    ]),
  ),
  platforms: Object.fromEntries(
    [...new Set(raw.flatMap((d) => d.platforms))].map((k) => [
      k,
      index.get("/platforms/" + k)!.name,
    ]),
  ),
};
