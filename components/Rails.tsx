import { resourceCards, topics } from "@/lib";
import type { Resource } from "@/lib/resources";
import { SearchButton } from "./Command";
export function Library({ path }: { path: string }) {
  const directory = path.startsWith("/directory");
  const groups = directory
    ? ["Directory", "Collections"]
    : ["Guides", "Glossary"];
  return (
    <aside className="library rail" aria-label="Browse library">
      <SearchButton />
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
export function Outline({ r }: { r: Resource }) {
  return (
    <aside className="rail outline-links" aria-label="Article contents">
      <small>On this page</small>
      <a href="#key-facts">Key facts</a>
      <a href="#reference">Reference table</a>
      {r.steps && <a href="#steps">Release steps</a>}
      {r.notes.map(([title], i) => (
        <a key={title} href={"#note-" + (i + 1)}>
          {title}
        </a>
      ))}
      <a href="#faq">Common questions</a>
      {r.faq.map(([q], i) => (
        <a className="nested" key={q} href={"#question-" + i}>
          {q}
        </a>
      ))}
      <a href="#references">References</a>
      <a href="#related">Related reading</a>
    </aside>
  );
}
