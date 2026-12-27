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
      <h2>Explore the example builds</h2>
      <div className="pills">
        <a href="/projects/lmarzen--esp32-weather-epd">Weather display</a>
        <a href="/projects/jnthas--clockwise">Clockwise</a>
        <a href="/projects/akuehlewind--esphome-touch-display-mount">
          Touch panel
        </a>
      </div>
      <h2>Before you fabricate</h2>
      <div className="pills">
        <a href="/blog/ai-agents-for-hardware-design">
          Review AI-generated designs
        </a>
        <a href="/blog/agent-native-hardware">Design for agents</a>
        <a href="/blog/3d-printed-replacement-parts">
          Check replacement part fit
        </a>
      </div>
    </div>
  );
}
