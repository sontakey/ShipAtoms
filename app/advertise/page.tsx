import { Schema } from "@/components/Schema";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Panel, SectionHeading } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import { Inquiry } from "./Inquiry";
import styles from "./advertise.module.css";

export const metadata = pageInfo("/advertise");

const rates = [
  ["Featured listing", "One device or collection page", "$49", "per month"],
  ["Field Notes sponsor line", "One weekly issue", "$29", "per issue"],
  ["Sponsored build guide", "One reproducible walkthrough", "$199", "one-time"],
  [
    "Founding bundle",
    "One featured listing for three months and two newsletter lines",
    "$149",
    "total",
  ],
];

export default function Advertise() {
  return (
    <article className={`wrap ${styles.page}`}>
      <Schema path="/advertise" />
      <Breadcrumb>Advertise</Breadcrumb>
      <PageHero
        art="projects"
        summary="Makers, students and engineers come here to learn how to build hardware. They browse open-source projects, boards, platforms and collections to decide what to build and which board to use."
      >
        Advertise on ShipAtoms
      </PageHero>
      <p>
        Build guides, comparisons and tools help readers work through projects
        ranging from ESP32 voice assistants and open wearables to StackChan,
        Microduck and other physical AI builds.
      </p>
      <SectionNav label="Advertising">
        <a href="#placements">Placements</a>
        <a href="#rates">Founding rates</a>
        <a href="#policy">Editorial policy</a>
        <a href="#contact">Send an inquiry</a>
      </SectionNav>
      <SectionHeading id="placements">
        Where readers see your work
      </SectionHeading>
      <div className={styles.formats}>
        <Panel title="Featured listing" art="devices">
          <p>
            Introduce a project or product after the learning material on a
            platform, product or collection page. The card carries a “Featured”
            label.
          </p>
        </Panel>
        <Panel title="Field Notes" art="newsletter">
          <p>
            Share a resource in a short line marked “Sponsored” in one issue of
            our weekly newsletter.
          </p>
        </Panel>
        <Panel title="Sponsored build guide" art="projects">
          <p>
            Teach a build readers can repeat with a parts list, code and a test
            for the finished project. We label the guide “Sponsored”.
          </p>
        </Panel>
      </div>
      <SectionHeading id="rates">Founding sponsor rates</SectionHeading>
      <p>
        ShipAtoms is early. We share current audience figures on request. These
        proposed founding rates stay fixed for your first three months.
      </p>
      <dl className={styles.rates}>
        {rates.map(([name, detail, price, unit]) => (
          <div key={name}>
            <dt>
              <strong>{name}</strong>
              {detail}
            </dt>
            <dd>
              <strong>{price}</strong>
              {unit}
            </dd>
          </div>
        ))}
      </dl>
      <SectionHeading id="policy">Editorial policy</SectionHeading>
      <p>
        Basic catalog listings stay free. We label every paid placement and keep
        it separate from editorial picks. Sponsors never influence rankings,
        Daily Five picks, comparisons or editorial decisions. We may decline
        placements that don’t help builders.
      </p>
      <Panel
        id="contact"
        title="Tell us what readers could build"
        art="newsletter"
      >
        <Inquiry />
        <a data-inquiry="sponsorship" href="mailto:hello@shipatoms.com">
          Email hello@shipatoms.com
        </a>
      </Panel>
    </article>
  );
}
