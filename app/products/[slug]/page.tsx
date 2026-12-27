import ShareBar from "@/components/ShareBar";
import {Connections} from "@/components/Connections"
import { ProductPage, type Params } from "@/components/Bench";
import { products } from "@/lib/bench";
import { pageInfo } from "@/lib";
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Params) {
  return pageInfo("/products/" + (await params).slug);
}
export default async function Page({ params }: Params) {
  const { slug } = await params;
  return (
    <>
      <ProductPage p={products.find((r) => r.slug === slug)!} /><ShareBar title={products.find(r=>r.slug===slug)!.name} /><Connections href={"/products/"+slug}/>
    </>
  );
}
