import {Connections} from "@/components/Connections"
import { ContextBar } from "@/components/Copy";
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
      <ContextBar slug={slug} />
      <ProductPage p={products.find((r) => r.slug === slug)!} /><Connections href={"/products/"+slug}/>
    </>
  );
}
