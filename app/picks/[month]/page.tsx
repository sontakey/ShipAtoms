import { notFound } from "next/navigation";
import { pageInfo } from "@/lib";
import { archives } from "@/lib/picks";
import { Edition } from "../Edition";

export const dynamicParams = false;
export const generateStaticParams = () => archives.map(({ month }) => ({ month }));
type Props = { params: Promise<{ month: string }> };

function archivedEdition(month: string) {
  return archives.find((edition) => edition.month === month) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  return pageInfo("/picks/" + archivedEdition((await params).month).month);
}

export default async function Page({ params }: Props) {
  return <Edition edition={archivedEdition((await params).month)} />;
}
