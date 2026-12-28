import { Schema } from "@/components/Schema";
import { CollectionPage } from "@/components/Content";
import { SectionNav } from "@/components/PageKit";
import { pageInfo } from "@/lib";
import {
  experiments,
  groups,
  leads,
  libraries,
  aliases,
  labels,
  devices,
  hosts,
  examples,
  legacy,
} from "@/lib/finder-data";
import Finder from "./Finder";
import "./finder.css";
export const metadata = pageInfo("/build-finder");
export default function Page() {
  return (
    <CollectionPage path="/build-finder">
      <Schema path="/build-finder" />
      <SectionNav label="Build resources">
        <a href="#bench">My bench</a>
        <a href="#results">Results</a>
        <a href="/build-planner">Build planner</a>
        <a href="/esp32-projects">ESP32 projects</a>
      <a href="/blueprint">Idea-to-Hardware Blueprint</a></SectionNav>
      <Finder
        data={{
          experiments,
          groups,
          leads,
          libraries,
          aliases,
          labels,
          devices,
          hosts,
          examples,
          legacy,
        }}
      />
    </CollectionPage>
  );
}
