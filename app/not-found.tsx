import {
  Breadcrumb,
  LinkSection,
  PageHero,
  ReadingLink,
} from "@/components/PageKit";

export default function NotFound() {
  return (
    <div className="wrap missing-page">
      <Breadcrumb>404</Breadcrumb>
      <PageHero
        art="featured-projects"
        summary="The link may be out of date. Find a project, check a pinout or pick up a new skill below."
      >
        Page not found
      </PageHero>
      <LinkSection title="Back to the bench" id="start">
        <ReadingLink href="/guides">Learn with a build guide</ReadingLink>
        <ReadingLink href="/directory">Browse hardware projects</ReadingLink>
        <ReadingLink href="/tools">
          Open the calculators and pinout tools
        </ReadingLink>
        <ReadingLink href="/sitemap-html">See every section</ReadingLink>
      </LinkSection>
    </div>
  );
}
