import registry from "@/data/page-dates.json";
import { posts } from "./blog";
import { logs, logPath } from "./build-logs";
import { issues, issuePath } from "./newsletter/issues";
import { pairs } from "./programmatic";

// Editorial records own publication. Rendered revisions may advance modification.
const dates: Record<string, string[]> = { ...registry };
for (const p of posts) dates[p.href] = [p.published, p.modified];
for (const l of logs) dates[logPath(l)] = [l.date, l.date];
for (const i of issues) {
  const day = i.slug.slice(0, 10);
  dates[issuePath(i.slug)] = [day, day];
}
export function pageDates(path: string) {
  const day = path.match(/^\/trends\/daily\/(\d{4}-\d\d-\d\d)$/)?.[1];
  const entry = day
    ? [day, day]
    : (dates[path] ??
      dates["app" + path + "/page.tsx"] ??
      (path === "/vibe-manufacturing"
        ? dates["app/[section]/page.tsx"]
        : path.startsWith("/how-to-flash/") ||
            pairs.some((p) => p.href === path)
          ? dates["lib/programmatic.ts"]
          : /^\/(guides|glossary|compare|tools|charts)\//.test(path)
            ? dates["lib/resources.ts"]
            : /^\/(projects|products|research)\//.test(path)
              ? dates["/" + path.split("/")[1] + "/*"]
              : undefined));
  if (entry) {
    const revision = (registry as Record<string, string[]>)[path]?.[1];
    return { publishedTime: entry[0], modifiedTime: revision > entry[1] ? revision : entry[1] };
  }
}
