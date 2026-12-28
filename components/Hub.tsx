import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { CardGrid } from "@/components/LibraryKit";
import { sceneFor } from "@/lib/sceneFor";
import { Schema } from "./Schema";
import { pages, index, base } from "@/lib";
import "./hub.css";
export function Hub({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const p = index.get(path)!;
  return (
    <div className="wrap hub">
      <Schema
        path={path}
        objects={[
          {
            "@type": path === "/trends" ? "CollectionPage" : "WebPage",
            name: p.name,
            url: base + path,
            description: p.summary,
          },
        ]}
      />
      <div className="hubIntro">
        <Breadcrumb>{p.name}</Breadcrumb>
        <PageHero
          art={path === "/trends" ? "trends" : sceneFor(path)}
          summary={p.summary}
        >
          {p.name}
        </PageHero>
      </div>
      <SectionNav label="Hardware hacker tools">
        {pages
          .filter((x) => x.section === "hacker-tools")
          .map((x) => (
            <a
              key={x.href}
              aria-current={x.href === path ? "page" : undefined}
              href={x.href}
            >
              {x.name}
            </a>
          ))}
      </SectionNav>
      {children}
      <nav aria-label="Explore hardware">
        <CardGrid
          compact
          items={[
            { href: "/products", title: "Hardware catalog", art: "devices" },
            { href: "/software", title: "Software", art: "featured-software" },
            {
              href: "/build-planner",
              title: "Build planner",
              art: "manufacturing",
            },
          ]}
        />
      </nav>
    </div>
  );
}
