import {Connections} from "@/components/Connections"
import { RepoPage, type Params } from "@/components/Bench";
import { software } from "@/lib/bench";
import { pageInfo } from "@/lib";
export const dynamicParams = false;
export function generateStaticParams() {
  return software.filter((s) => !s.projectSlug).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Params) {
  return pageInfo("/software/" + (await params).slug);
}
export default async function Page({ params }: Params) {
  const { slug } = await params;
  return <><RepoPage s={software.find((r) => r.slug === slug)!} /><Connections href={"/software/"+slug}/></>;
}
