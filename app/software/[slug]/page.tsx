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
  return pageInfo("/software/" + (await params).slug);
}
export default async function Page({ params }: Params) {
  const { slug } = await params;
  const tool = pcbProfiles.find((t) => t.slug === slug);
  if (tool) return <PcbProfile tool={tool} />;
  return (
    <>
      <RepoPage s={software.find((r) => r.slug === slug)!} />
      <Connections href={"/software/" + slug} />
    </>
  );
}
