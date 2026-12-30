import { resourceCards, topics } from "@/lib";
import { SearchButton } from "./Command";
export function Library({ path }: { path: string }) {
  const directory = path.startsWith("/directory");
  const groups = directory
    ? ["Directory", "Collections"]
    : ["Guides", "Glossary"];
  return (
    <aside className="library rail" aria-label="Browse library">
      {directory && <SearchButton />}
      {directory && <a href="/new">Newly added</a>}
      {groups.map((group, i) => {
        const links = directory
          ? i
            ? [
                "esp32-projects",
                "additive-manufacturing",
                "vibe-manufacturing",
                "fab-mcps",
              ].map((s) => ({
                href: "/" + s,
                name: s
                  .replaceAll("-", " ")
                  .replace("esp32", "ESP32")
                  .replace("mcps", "MCPs"),
              }))
            : ["", ...topics].map((t) => ({
                name: t || "All hardware",
                href: "/directory" + (t ? "/" + t : ""),
              }))
          : resourceCards.filter((c) => c.tag === group.toLowerCase());
        return (
          <div key={group}>
            <small>{group}</small>
            {links.map((c) => (
              <a
                href={c.href}
                key={c.href}
                aria-current={path === c.href ? "page" : undefined}
              >
                {c.name.replace(/^What Is (an? )?/i, "").replace(/\?$/, "")}
              </a>
            ))}
          </div>
        );
      })}
    </aside>
  );
}
