import { PageHero, SectionNav } from "@/components/PageKit";
import { pageInfo } from "@/lib";
import { projects } from "@/lib/catalog";
import { sources } from "@/lib/source";
import { platformsFor } from "@/lib/membership";
import { Schema } from "@/components/Schema";
import Planner from "./Planner";
import "@/components/platforms.css";
export const metadata = pageInfo("/build-planner");
export default function Page() {
  const options = projects.flatMap((p) => {
    const members = platformsFor(p);
    if (!members.length) return [];
    const s = sources[p.slug];
    return [
      {
        families: members.map((x) => x.slug),
        slug: p.slug,
        name: p.name,
        url: p.url + "/tree/" + s.sha,
        license: p.license,
        check: p.summary,
      },
    ];
  });
  return (
    <div className="wrap platforms">
      <Schema
        path="/build-planner"
        objects={[
          {
            "@type": "WebApplication",
            name: "Hardware build planner",
            applicationCategory: "DesignApplication",
            operatingSystem: "Web",
          },
        ]}
      />
      <div className="eyebrow">
        <a href="/products">Products</a> · <a href="/software">Software</a> ·{" "}
        <a href="/platforms">Platforms</a> / Build planner
      </div>
      <PageHero
        art="manufacturing"
        summary={
          <>
            Choose a board and a project. Save the parts, checks and open
            questions for your bench. For ESP32 repository analysis and
            fabrication files, use the{" "}
            <a className="underline" href="/esp32-build-planner">
              ESP32 build planner
            </a>
            .
          </>
        }
      >
        Plan a hardware build
      </PageHero>
      <SectionNav label="Project discovery"><a href="/build-finder">Find builds for hardware you own</a><a href="/blueprint">Idea-to-Hardware Blueprint</a></SectionNav>
      <Planner options={options} />
    </div>
  );
}
