import { notFound } from "next/navigation";
import { pageInfo } from "@/lib";
import { flashBoards } from "@/lib/flash-boards";
import { Directory } from "../Directory";
export const dynamicParams = false;
export const generateStaticParams = () =>
  flashBoards.map(({ slug }) => ({ board: slug }));
type Props = { params: Promise<{ board: string }> };
async function find(props: Props) {
  const { board } = await props.params;
  return flashBoards.find((b) => b.slug === board) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const b = await find(props);
  return pageInfo("/flash/" + b.slug);
}
export default async function Page(props: Props) {
  return <Directory board={await find(props)} />;
}
