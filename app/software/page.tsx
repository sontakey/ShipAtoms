import { Catalog } from "@/components/Bench";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/software");
export default function Page() {
  return <Catalog />;
}
