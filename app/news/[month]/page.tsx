import { notFound } from "next/navigation";
import { pageInfo } from "@/lib";
import { months } from "@/lib/news";
import { Wire } from "../Wire";
export const dynamicParams = false;
export const generateStaticParams = () => months.map((month) => ({ month }));
type Props = { params: Promise<{ month: string }> };
export async function generateMetadata({ params }: Props) {
  const { month } = await params;
  if (!months.includes(month)) notFound();
  return pageInfo("/news/" + month);
}
export default async function Page({ params }: Props) {
  return <Wire month={(await params).month} />;
}
