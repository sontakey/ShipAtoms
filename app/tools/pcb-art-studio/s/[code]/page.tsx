import type { Metadata } from "next";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import Studio from "../../Studio";
import "../../studio.css";
import { decodeDesign, designOgImageUrl, designSummary } from "@/lib/pcb-art-studio/share";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const design = decodeDesign(code);
  const { title, description } = designSummary(design);
  const ogImage = designOgImageUrl(design);
  const url = "https://shipatoms.com/tools/pcb-art-studio/s/" + encodeURIComponent(code);

  return {
    title,
    description,
    alternates: { canonical: "/tools/pcb-art-studio" },
    robots: { index: false, follow: true },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "ShipAtoms",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SharedBoardPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <>
      <div className="wrap pcbStudio">
        <Breadcrumb parent={["/tools/pcb-art-studio", "PCB Art Studio"]}>
          Shared 3D board
        </Breadcrumb>
        <PageHero
          art="featured-software"
          summary="Spin this shared PCB design in 3D, customize soldermask or finish, and export fabrication-ready Gerbers."
        >
          PCB Art Studio
        </PageHero>
        <Studio initialCode={code} />
      </div>
      <PillarBacklink path="/tools/pcb-art-studio" />
    </>
  );
}
