import { Catalog } from "@/components/Bench";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/products");
export default function Page() {
  return <Catalog hardware />;
}
