import products from "@/data/products.json";
import { Hub } from "@/components/Hub";
import Agents from "./Agents";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/mcp");
export default function Page() {
  return (
    <Hub path="/mcp">
      <a className="btn primary" style={{ marginBlock: 20 }} href="/pcb-tools">
        Compare PCB viewers, converters and MCP servers
      </a>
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
