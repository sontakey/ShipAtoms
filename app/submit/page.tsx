import { SubmitBuild } from "@/components/SubmitBuild";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { DetailLayout, Panel } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import "@/components/growth.css";
export const metadata = pageInfo("/submit");
export default function SubmitPage() {
  return (
    <div className="study study-page illustrated">
      <Schema path="/submit" />
      <Breadcrumb>Submit</Breadcrumb>
      <PageHero
        art="devices"
        summary="Teach another maker how to reproduce your work. Share a public repository and tell us what you learned on the bench."
      >
        Submit your build
      </PageHero>
      <SectionNav label="Maker resources">
        <a href="#review">How we verify builds</a>
        <a href="/badge">Find your badge</a>
        <a href="/directory">Browse builds</a>
      </SectionNav>
      <DetailLayout
        aside={
          <div id="review">
            <Panel title="ShipAtoms Submission Standard">
              <p>Submit an open-source build with a verifiable public repository and a clear license. Include a working prototype, reproducible steps and one lesson another builder can use. We exclude vaporware, renders without build evidence and announcement-only projects.</p>
              <ul className="list-disc pl-5 space-y-3">
                <li>
                  Check the public repository is active and review its license.
                </li>
                <li>
                  Match board revisions and wiring to source files and hardware
                  documentation.
                </li>
                <li>Trace photos to the project or manufacturer.</li>
                <li>
                  Review build and flash steps. Label what was tested and leave
                  out unsupported claims.
                </li>
              </ul>
            </Panel>
          </div>
        }
      >
        <Panel title="Project details">
          <SubmitBuild />
        </Panel>
      </DetailLayout>
    </div>
  );
}
