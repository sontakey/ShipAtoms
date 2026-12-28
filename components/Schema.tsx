import { base, index } from "@/lib";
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
    logo: base + "/brand/shipatoms-mark.svg?v=b1",
    founder: {
      "@type": "Person",
      name: "Sameer Sontakey",
      url: base + "/about",
    },
  };
  const site = {
    "@type": "WebSite",
    "@id": base + "/#site",
    name: "ShipAtoms",
    url: base,
    publisher: { "@id": org["@id"] },
  };
  const crumb = {
    "@type": "BreadcrumbList",
    itemListElement: ["", ...parts]
      .map((_, i) => "/" + parts.slice(0, i).join("/"))
      .filter((href) => href !== "/flash/apps")
      .map((prefix, i) => {
        const href =
          prefix === "/newsletter/issues" ? "/newsletter/archive" : prefix;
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
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [org, site, ...(parts.length ? [crumb] : []), ...objects],
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
