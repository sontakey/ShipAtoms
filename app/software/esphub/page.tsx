import { PillarBacklink } from "@/components/PillarBacklink";
import { ActionLink } from "@/components/ShellKit";
import { ReadingLayout } from "@/components/ReadingKit";
import { Schema } from "@/components/Schema";
import { Connections } from "@/components/Connections";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import { index, pageInfo } from "@/lib";
export const metadata = pageInfo("/software/esphub");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/software/esphub" />
    </>
  );
}

function Page() {
  return (
    <article className="wrap blockpad illustrated">
      <Schema path="/software/esphub" />
      <Breadcrumb parent={["/catalog", "Catalog"]}>EspHub</Breadcrumb>
      <PageHero
        detail
        details={
          <div className="lead-actions">
            <ActionLink primary href="https://esphub.ai/">
              Open EspHub
            </ActionLink>
          </div>
        }
        art="featured-hero"
        summary={index.get("/software/esphub")!.summary}
      >
        EspHub
      </PageHero>

      <ReadingLayout
        items={[
          ["overview", "Recovery"],
          ["explore-catalog", "Related tools"],
        ]}
      >
        <Panel id="overview" title="Keep a wired recovery path">
          <p>
            <a href="https://esphub.ai/">EspHub</a> lists 272 supported ESP32
            boards and lets coding agents build firmware, deploy over the air
            and roll back. Check the exact board and partition layout first.
            Keep a known-good image and USB cable handy. Test rollback on the
            bench before installing a device remotely.
          </p>
        </Panel>
        <Connections embedded href="/software/esphub" />
        <SectionNav label="ESP32 resources">
          <a href="/catalog?q=ESP32">ESP32 catalog</a>
          <a href="/esp32-projects">ESP32 projects</a>
          <a href="/mcp">MCP</a>
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
