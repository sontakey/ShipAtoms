import { Schema } from "@/components/Schema";
import { ActionLink } from "@/components/ShellKit";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { Panel, SectionHeading, CardGrid } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";
import styles from "./sponsors.module.css";

export const metadata = pageInfo("/sponsors");

const formats = [
  [
    "Field Notes",
    "Support an issue of our weekly newsletter. A short sponsor message sits alongside the week’s projects and bench tests.",
    "newsletter",
  ],
  [
    "Educational tutorial",
    "Help readers build something they can test. A sponsored walkthrough includes the parts, code and a way to check the result.",
    "projects",
  ],
  [
    "Sponsored placement",
    "Introduce a useful tool or resource in a labeled space separate from the Daily Five editorial picks.",
    "blog",
  ],
  [
    "Product launch",
    "Show what a new board can do with a sponsored first build, setup instructions and links to the documentation.",
    "devices",
  ],
];

export default function Sponsors() {
  return (
    <article className={`wrap ${styles.page}`}>
      <Schema path="/sponsors" />
      <Breadcrumb>Sponsorships</Breadcrumb>
      <PageHero
        art="projects"
        summary="Help someone take a hardware project from a sketch to a working prototype. Support a hands-on lesson, a build guide or an issue of Field Notes."
      >
        Sponsor ShipAtoms
      </PageHero>
      <SectionNav label="Sponsorships">
        <a href="#formats">Formats</a>
        <a href="#editorial">Editorial policy</a>
        <a href="#contact">Get in touch</a>
      </SectionNav>
      <SectionHeading id="formats">Ways to support readers</SectionHeading>
      <div className={styles.formats}>
        {formats.map(([title, copy, art]) => (
          <Panel key={title} title={title} art={art}>
            <p>{copy}</p>
          </Panel>
        ))}
      </div>
      <SectionHeading id="editorial">Editorial independence</SectionHeading>
      <p>
        Basic catalog listings are free. We clearly label every paid placement.
        Sponsors have no control over editorial picks or rankings.
      </p>
      <CardGrid
        items={[
          {
            href: "/lessons",
            title: "Try a hardware lesson",
            description: "Explore servo motion and program a robot face.",
          },
          {
            href: "/newsletter/archive",
            title: "Read Field Notes",
            description: "Browse the weekly newsletter archive.",
          },
        ]}
      />
      <Panel id="contact" title="Tell us about your idea" art="newsletter">
        <p>
          We arrange placements individually. Tell Sameer what readers could
          build, where to find the documentation and when you’d like to publish.
        </p>
        <ActionLink
          data-inquiry="sponsorship"
          href="mailto:sontakey@gmail.com?subject=ShipAtoms%20sponsorship"
        >
          Email Sameer about sponsorship
        </ActionLink>
      </Panel>
    </article>
  );
}
