import { projects as firmware, appPath } from "./flash";
import { hardwareGroups } from "./hardwareGroups";
import { pages, index, directory, scoped, mapEntries } from "./index";
import { group, projectCard, projects } from "./catalog";
import { ranked } from "./ranking";
import { items } from "./unified";
import { hubs, match } from "./filters";
import ai from "@/data/ai-categories.json";
import voices from "@/data/voice.json";
import { discoveryGuides, wearables } from "./wearables";
import { pcbTools } from "./pcb";
import { chips } from "./programmatic";
import { demos } from "./demos";
import { packRows } from "./packRows";

type Entry = { href: string; name: string };
export function listing(path: string): Entry[] {
  const [, section, slug] = path.split("/");
  if (path === "/flash/collections/app-pixels")
    return Object.values(firmware)
      .filter((app) => app.collection === "app-pixels")
      .map((app) => ({ name: app.name, href: appPath(app) }));
  if (path === "/collections/ai-hardware")
    return hardwareGroups.flatMap(group => group.devices.map(([href, , label]) => ({
      href, name: label || items.find(row => row.href === href)!.name,
    })));
  if (path === "/catalog") return items.slice(0, 36);
  if (path === "/build-packs")
    return packRows()
      .slice(0, 24)
      .map((x) => ({ href: x.path, name: x.repo }));
  if (path === "/demos")
    return demos.map((d) => ({ href: d.url, name: d.title }));
  if (path === "/reels")
    return demos
      .filter((d) => !d.unavailable && d.videoUrl && d.poster)
      .map((d) => ({ href: "/reels/" + d.postId, name: d.title }));
  if (path === "/pcb-tools") return pcbTools;
  if (path === "/trends")
    return [
      "/top",
      "/trends/daily",
      "/pcb-tools",
      "/directory/body",
      "/collections/open-wearables",
    ].map((h) => index.get(h)!);
  if (path === "/trends/daily" || path === "/newsletter/archive")
    return pages.filter((p) =>
      p.href.startsWith(
        path === "/trends/daily" ? path + "/" : "/newsletter/issues/",
      ),
    );
  if (section === "sitemap-html")
    return slug
      ? mapEntries(slug)
      : pages.filter(
          (p) =>
            p.section !== "projects" &&
            p.section !== "authors" &&
            p.href !== path,
        );
  if (section === "collections" && slug) {
    if (Object.hasOwn(ai, slug))
      return ai[slug as keyof typeof ai].map((x) => ({
        href:
          x.links.find((link) => {
            const slug = x.repo.toLowerCase().replace("/", "--");
            return (
              /^\/(projects|discoveries|software)\//.test(link) &&
              link.split("/").at(-1) === slug &&
              index.has(link)
            );
          }) || "https://github.com/" + x.repo,
        name: x.name,
      }));
    if (slug === "voice-assistants") return voices;
    if (slug === "open-wearables")
      return wearables.map((w) => ({
        href:
          discoveryGuides[w.name] || (w.slug ? "/projects/" + w.slug : w.repo),
        name: w.name,
      }));
    const h = hubs.find((h) => h.slug === slug)!;
    return items.filter((x) => match(x, h.filter)).slice(0, 9);
  }
  if (section === "chips" && slug)
    return chips.find((c) => c.href === path)!.rows.map(projectCard);
  const rows =
    section === "directory"
      ? slug
        ? scoped(slug)
        : directory
      : section === "esp32-projects"
        ? slug
          ? projects.filter((p) => p.category_slug === slug).map(projectCard)
          : group("ESP32")
        : path === "/fab-mcps"
          ? group("MCP")
          : path === "/additive-manufacturing"
            ? group("Additive")
            : null;
  if (rows) return ranked(rows, "").slice(0, 12);
  if (
    !slug &&
    /^(collections|guides|glossary|compare|tools|charts|authors|lessons|build-logs|blog|how-to-flash|chips)$/.test(
      section,
    )
  )
    return pages.filter(
      (p) =>
        p.href.startsWith(path + "/") &&
        p.href !== "/compare/ai-schematic-generators",
    );
  return [];
}
