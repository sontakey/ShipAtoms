import { PillarBacklink } from "@/components/PillarBacklink";
import { Breadcrumb } from "@/components/PageKit";
import { pageInfo } from "@/lib";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import Planner from "./Planner";
import "./planner.css";
export const metadata = pageInfo("/esp32-build-planner");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/esp32-build-planner" />
    </>
  );
}

function Page() {
  return (
    <div className="wrap planner">
      <Schema path="/esp32-build-planner" />
      <Breadcrumb parent={["/esp32-projects", "ESP32 projects"]}>Build planner</Breadcrumb>
      <a href="/build-planner">Other hardware platforms →</a>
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
