import registry from "@/data/page-dates.json";
import { posts } from "./blog";
import { logs, logPath } from "./build-logs";
import { issues, issuePath } from "./newsletter/issues";
import { pairs } from "./programmatic";

// Run npm run seo:dates after committing new content. Explicit path dates
// win over the section snapshot. Bump only the second date on substantive edits.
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
          : /^\/(guides|glossary|compare|tools)\//.test(path)
            ? dates["lib/resources.ts"]
            : /^\/(projects|products|research)\//.test(path)
              ? dates["/" + path.split("/")[1] + "/*"]
              : undefined));
  if (entry) return { publishedTime: entry[0], modifiedTime: entry[1] };
}
