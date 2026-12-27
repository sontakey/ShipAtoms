import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import Planner from "./Planner";
import "./planner.css";
export const metadata = {
  title: "ESP32 build planner | ShipAtoms",
  description:
    "Plan an ESP32 build from a public GitHub project. Check parts, find manufacturing files and download a revision-pinned package.",
  alternates: { canonical: "/esp32-build-planner" },
};
export default function Page() {
  return (
    <div className="wrap planner">
      <Schema path="/esp32-build-planner" />
      <a className="eyebrow" href="/esp32-projects">
        ← ESP32 projects
      </a>
      <a className="eyebrow" href="/build-planner">
        Other hardware platforms →
      </a>
      <Planner />
      <SectionHeading>Explore the example builds</SectionHeading>
      <CardGrid
        compact
        items={[
          {
            href: "/projects/lmarzen--esp32-weather-epd",
            title: "Weather display",
          },
          { href: "/projects/jnthas--clockwise", title: "Clockwise" },
          {
            href: "/projects/akuehlewind--esphome-touch-display-mount",
            title: "Touch panel",
          },
        ]}
      />
      <SectionHeading>Before you fabricate</SectionHeading>
      <CardGrid
        compact
        items={[
          {
            href: "/blog/ai-agents-for-hardware-design",
            title: "Review AI-generated designs",
          },
          { href: "/blog/agent-native-hardware", title: "Design for agents" },
          {
            href: "/blog/3d-printed-replacement-parts",
            title: "Check replacement part fit",
          },
        ]}
      />
    </div>
  );
}
