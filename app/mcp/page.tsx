import products from "@/data/products.json";
import { Hub } from "@/components/Hub";
import Agents from "./Agents";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/mcp");
export default function Page() {
  return (
    <Hub path="/mcp">
      <Agents
        products={products.map(({ slug, name, brand }) => ({
          slug,
          name,
          brand,
        }))}
      />
    </Hub>
  );
}
