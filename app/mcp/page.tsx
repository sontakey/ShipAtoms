import { PillarBacklink } from "@/components/PillarBacklink";
import { ActionLink } from "@/components/ShellKit";
import products from "@/data/products.json";
import { Hub } from "@/components/Hub";
import Agents from "./Agents";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/mcp");
export default function PageWithGuide() {
  return (
    <>
      <Page />
      <PillarBacklink path="/mcp" />
    </>
  );
}

function Page() {
  return (
    <Hub path="/mcp">
      <ActionLink primary style={{ marginBlock: 20 }} href="/pcb-tools">
        Compare PCB viewers, converters and MCP servers
      </ActionLink>
      <ActionLink href="/collections/ai-lab-instruments">Explore lab instruments and scope control</ActionLink>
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
