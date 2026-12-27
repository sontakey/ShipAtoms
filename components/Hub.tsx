import { sceneFor } from "@/lib/sceneFor";
import { Scene } from "@/components/Scene";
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
      <nav aria-label="Hardware hacker tools">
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
      </nav>
      <div className="hubIntro">
        <h1>
          <Scene
            eager
            variant="banner"
            art={path === "/trends" ? "trends" : sceneFor(path)}
          >
            {p.name}
          </Scene>
        </h1>
        <p>{p.summary}</p>
      </div>
      {children}
      <nav aria-label="Explore hardware">
        <a href="/products">Hardware catalog</a>
        <a href="/software">Software</a>
        <a href="/build-planner">Build planner</a>
      </nav>
    </div>
  );
}
