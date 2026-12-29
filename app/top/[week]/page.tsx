import { notFound } from "next/navigation";
import { pageInfo } from "@/lib";
import weeks from "@/data/top/weeks.json";
import { Top } from "../Top";
export const dynamicParams = false;
export const generateStaticParams = () => weeks.map((week) => ({ week }));
type Props = { params: Promise<{ week: string }> };
export async function generateMetadata({ params }: Props) {
  const { week } = await params;
  if (!weeks.includes(week)) notFound();
  return pageInfo("/top/" + week);
}
export default async function Page({ params }: Props) {
  return <Top week={(await params).week} />;
}
