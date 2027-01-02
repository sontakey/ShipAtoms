import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import { sharedMetadata } from "@/lib/pcb-art-studio/metadata";
import { studioPath } from "@/lib/pcb-art-studio/share";
import { resolveDraft } from "@/lib/pcb-art-studio/storage";
import Studio from "../../Studio";
import "../../studio.css";

type Props = { params: Promise<{ code: string }> };
const shared = cache(async (code: string) => {
  const draft = await resolveDraft(code);
  if (!draft) notFound();
  return draft.design;
});
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const d = await shared(code);
  return sharedMetadata(d, code);
}
export default async function SharedBoardPage({ params }: Props) {
  const { code } = await params;
  const design = await shared(code);
  return (
    <>
      <div className="wrap pcbStudio">
        <Breadcrumb parent={[studioPath, "PCB Art Studio"]}>
          Shared board
        </Breadcrumb>
        <Studio key={code} initialCode={code} initialDesign={design}>
          <PageHero
            art="featured-software"
            summary="Turn the board in 3D or remix a copy."
          >
            PCB Art Studio
          </PageHero>
        </Studio>
      </div>
      <PillarBacklink path={studioPath} />
    </>
  );
}
