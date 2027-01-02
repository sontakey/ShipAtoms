import { pageDates } from "@/lib/pageDates";
import { listing } from "@/lib/listings";
import { pcbTools } from "@/lib/pcb";
import { base, index, pageInfo } from "@/lib";
export function Schema({
  path,
  objects = [],
}: {
  path: string;
  objects?: object[];
}) {
  const parts = path.split("/").slice(1).filter(Boolean);
  const org = {
    "@type": "Organization",
    "@id": base + "/#org",
    name: "ShipAtoms",
    url: base,
    logo: {
      "@type": "ImageObject",
      url: base + "/brand/shipatoms-mark-512.png",
      width: 512,
      height: 512,
    },
    description:
      "ShipAtoms publishes hardware build guides, firmware references and hands-on lessons for makers.",
    founder: {
      "@type": "Person",
      "@id": base + "/about#person",
      name: "Sameer Sontakey",
      url: base + "/about",
    },
    sameAs: ["https://github.com/sontakey/ShipAtoms"],
  };
  const site = {
    "@type": "WebSite",
    "@id": base + "/#site",
    name: "ShipAtoms",
    alternateName: ["shipatoms.com", "ShipAtoms: From bits to atoms"],
    url: base,
    publisher: { "@id": org["@id"] },
  };
  const crumb = {
    "@type": "BreadcrumbList",
    itemListElement: ["", ...parts]
      .map((_, i) => "/" + parts.slice(0, i).join("/"))
      .filter((href) => href !== "/flash/apps" && href !== "/flash/collections" && href !== "/pcb-art")
      .map((prefix, i) => {
        const href =
          prefix === "/discoveries"
            ? "/collections/x-hardware-discoveries"
            : prefix === "/newsletter/issues"
              ? "/newsletter/archive"
              : prefix;
        return {
          "@type": "ListItem",
          position: i + 1,
          item: base + (href === "/projects" ? "/directory" : href),
          name:
            index.get(href)?.name ||
            (href === "/projects" ? "Projects" : "ShipAtoms"),
        };
      }),
  };
  const url = base + path;
  const { description, openGraph } = pageInfo(path);
  const name = index.get(path)!.name;
  const id = url + "#page";
  const dates = pageDates(path);
  const input = objects as NodeData[];
  const existing = input.find((o) => pageTypes.has(o["@type"]));
  const entities = input
    .filter((o) => o !== existing && o["@type"] !== "ItemList")
    .map((o) => ({ ...o }));
  const prior =
    existing?.mainEntity ?? input.find((o) => o["@type"] === "ItemList");
  const rows =
    prior?.itemListElement ??
    listing(path).map(({ href, name }) => ({
      url: new URL(href, base).href,
      name,
    }));
  if (rows.length) {
    const itemListElement = rows
      .slice(0, 24)
      .map((row: NodeData, i: number) => ({
        "@type": "ListItem",
        position: i + 1,
        url: row.url,
        name: row.name || index.get(new URL(row.url).pathname)?.name,
      }));
    entities.unshift({
      "@type": "ItemList",
      numberOfItems: itemListElement.length,
      itemListElement,
    });
  }
  if (
    path.startsWith("/software/") &&
    !entities.some((n) => n["@type"] === "SoftwareSourceCode")
  ) {
    const repo =
      path === "/software/solidcraft"
        ? "https://github.com/tangency-labs/solidcraft"
        : pcbTools.find((t) => t.href === path)?.repoUrl;
    entities.unshift({
      "@type": repo ? "SoftwareSourceCode" : "CreativeWork",
      codeRepository: repo || undefined,
    });
  }
  if (
    openGraph.type === "article" &&
    !entities.some((n) => articleTypes.has(n["@type"]))
  )
    entities.push({ "@type": "Article" });
  for (const [i, node] of entities.entries()) {
    node["@id"] ??= url + "#entity-" + (i + 1);
    if (articleTypes.has(node["@type"])) {
      if (!dates) throw Error("Missing editorial dates: " + path);
      Object.assign(node, {
        url,
        mainEntityOfPage: { "@id": id },
        headline: (node.headline || name).slice(0, 110),
        description: node.description || description,
        image: node.image || openGraph.images[0].url,
        author: node.author || { "@type": "Organization", "@id": org["@id"], name: org.name },
        publisher: { "@type": "Organization", "@id": org["@id"], name: org.name },
        datePublished: dates.publishedTime,
        dateModified: dates.modifiedTime,
      });
    }
    if (
      ["SoftwareSourceCode", "CreativeWork", "Dataset"].includes(node["@type"])
    ) {
      node.url ??= url;
      node.name ||= name;
      if (!node.description || node.description.length < 50)
        node.description = description;
    }
  }
  const article = entities.find((n) => articleTypes.has(n["@type"]));
  const primary = rows.length || path.startsWith("/projects/") || path.startsWith("/software/")
    ? entities[0]
    : article ?? entities[0];
  // Resolve the primary node before normalizing the subtype on the same entity.
  // Ahrefs only counts a plain "Article" type, not the ["Article","TechArticle"] array,
  // so technical articles are emitted as Article.
  for (const node of entities)
    if (node["@type"] === "TechArticle") node["@type"] = "Article";
  const page = {
    ...existing,
    "@type": rows.length
      ? "CollectionPage"
      : path.startsWith("/authors/")
        ? "ProfilePage"
        : path.startsWith("/products/")
          ? "ItemPage"
          : existing?.["@type"] === "AboutPage"
            ? "AboutPage"
            : "WebPage",
    "@id": id,
    url,
    name,
    description,
    isPartOf: { "@id": site["@id"] },
    inLanguage: "en-US",
    ...(dates && { datePublished: dates.publishedTime, dateModified: dates.modifiedTime }),
    mainEntity: primary ? { "@id": primary["@id"] } : undefined,
    ...(path === "/about"
      ? { about: { "@id": base + "/about#person" } }
      : {}),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@graph": [
              org,
              site,
              ...(parts.length ? [crumb] : []),
              page,
              ...entities,
            ],
          },
          omitEmpty,
        ).replace(/</g, "\\u003c"),
      }}
    />
  );
}

// Route templates supply heterogeneous Schema.org extensions.
type NodeData = Record<string, any>;
const pageTypes = new Set([
  "WebPage",
  "ItemPage",
  "CollectionPage",
  "ProfilePage",
  "AboutPage",
  "SearchResultsPage",
]);
const articleTypes = new Set(["Article", "TechArticle", "BlogPosting"]);
function omitEmpty(key: string, value: unknown) {
  if (value == null || value === "" || (Array.isArray(value) && !value.length))
    return undefined;
  if (
    key === "license" &&
    typeof value === "string" &&
    !/^https?:\/\//.test(value)
  )
    return undefined;
  return value;
}
