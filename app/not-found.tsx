import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { SearchButton } from "@/components/Command";
import LostVoxel from "@/components/LostVoxel";
import "./missing.css";

export const metadata = {
  title: "Page not found | ShipAtoms",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="wrap missing-page">
      <Breadcrumb>404</Breadcrumb>
      <div className="repair">
        <LostVoxel />
        <PageHero
          art="repair"
          summary="This piece is missing. Try searching for a board, project or guide."
          details={
            <div className="repair-actions">
              <SearchButton />
              <a href="/catalog">
                Browse catalog <span aria-hidden>→</span>
              </a>
            </div>
          }
        >
          Page not found
        </PageHero>
      </div>
      <SectionNav label="Explore ShipAtoms">
        <a href="/directory">Projects</a>
        <a href="/guides">Guides</a>
        <a href="/build-finder">Build Finder</a>
        <a href="/tools">Tools</a>
        <a href="/blog">Blog</a>
      </SectionNav>
    </div>
  );
}
