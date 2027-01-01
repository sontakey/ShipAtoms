import { index, furtherReading } from "@/lib";
import { posts } from "./blog";
import { packBoards } from "./buildPacks";
import { productPath } from "./bench";

// Curated examples work in both directions. Never infer a device from a topic.
const examples: Record<string, string[]> = {
  "/guides/esp32-iphone-agent": ["onehumanbeing--esp32-iphone-agent"],
  "/guides/prompt-to-hardware-prototype": ["atopile--atopile", "build123d--build123d"],
  "/guides/electronics-bom-and-component-sourcing": ["nvsofts--jlcpcb-parts-mcp"],
  "/guides/code-first-eda": ["atopile--atopile", "tscircuit--tscircuit"],
  "/guides/prompt-to-pcb": [
    "seeed-studio--kicad-mcp-server",
    "mixelpixx--kicad-mcp-server",
  ],
  "/guides/fab-mcps-and-apis": [
    "nvsofts--jlcpcb-parts-mcp",
    "sctg-development--jlcpcb-account-mcp",
  ],
};

export function guidesFor(slug: string) {
  return Object.keys(examples).filter((path) => examples[path].includes(slug));
}

export function learningLinks(path: string) {
  const post = posts.find((p) => p.href === path);
  const guides = Object.keys(examples).filter((h) =>
    furtherReading(h).includes(path),
  );
  const slugs = post
    ? [
        post.media,
        ...(post.id === "benchmarks" ? ["build123d--build123d", "cadquery--cadquery", "contextform--freecad-mcp"] : []),
        ...post.entities.map((x) => x.projectSlug),
        ...(post.id === "order" ? examples["/guides/fab-mcps-and-apis"] : []),
        ...(post.id === "cad"
          ? ["kittycad--modeling-app", "build123d--build123d"]
          : []),
        ...guides.flatMap((h) => examples[h]),
      ]
    : examples[path] || [];
  const projects = [...new Set(slugs)]
    .filter((s): s is string => !!s && index.has("/projects/" + s))
    .slice(0, 3);
  const devices = projects.flatMap((s) => packBoards(s).map(productPath));
  const links = [
    ...guides,
    ...projects.map((s) => "/projects/" + s),
    ...new Set(devices),
  ];
  return links.slice(0, 5).map((href) => ({
    href,
    title: index.get(href)!.name,
    meta: href.startsWith("/projects/")
      ? "Project"
      : href.startsWith("/guides/")
        ? "Guide"
        : "Compatible hardware",
  }));
}
