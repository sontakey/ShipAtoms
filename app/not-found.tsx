import { Breadcrumb, PageHero } from "@/components/PageKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";

export const metadata = { title: "Page not found | ShipAtoms" };

export default function NotFound() {
  return (
    <div className="wrap missing-page">
      <Breadcrumb>404</Breadcrumb>
      <PageHero
        art="featured-projects"
        summary="This address doesn’t lead to a page. Try a project, a guide or a bench tool instead."
      >
        Page not found
      </PageHero>
      <SectionHeading id="start">Back to the bench</SectionHeading>
      <CardGrid
        items={[
          {
            href: "/guides",
            title: "Learn a workflow",
            description:
              "Follow a design from its first schematic to a board you can send to the fab.",
            art: "manufacturing",
          },
          {
            href: "/directory",
            title: "Find a build",
            description: "Browse open projects by chip, license and platform.",
            art: "featured-hero",
          },
          {
            href: "/tools",
            title: "Check your design",
            description:
              "Look up ESP32 pins, size an insert or estimate fabrication limits.",
            art: "devices",
          },
          {
            href: "/sitemap-html",
            title: "Browse the site map",
            description:
              "Find a specific author, comparison, article or collection.",
            art: "authors",
          },
        ]}
      />
    </div>
  );
}
