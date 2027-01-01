import { ShareKit } from "@/components/ShareKit";
import { pcbProfiles } from "@/lib/pcb";
import { PcbProfile } from "@/components/PcbProfile";
import { Connections } from "@/components/Connections";
import { RepoPage, type Params } from "@/components/Bench";
import { software } from "@/lib/bench";
import { pageInfo } from "@/lib";
export const dynamicParams = false;
export function generateStaticParams() {
  return [...software.filter((s) => !s.projectSlug), ...pcbProfiles].map(
    ({ slug }) => ({ slug }),
  );
}
export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const metadata = pageInfo("/software/" + slug);
  // X rejects media requests carrying a third-party Referer.
  return slug === "josssphzhou--unbolt"
    ? { ...metadata, referrer: "no-referrer" as const }
    : metadata;
}
export default async function Page({ params }: Params) {
  const { slug } = await params;
  const tool = pcbProfiles.find((t) => t.slug === slug);

  return (
    <>
      {tool ? (
        <PcbProfile tool={tool} />
      ) : (
        <RepoPage s={software.find((r) => r.slug === slug)!} />
      )}
      <div className="wrap">
        <ShareKit slug={slug} />
      </div>
      {!tool && <Connections href={"/software/" + slug} />}
    </>
  );
}
