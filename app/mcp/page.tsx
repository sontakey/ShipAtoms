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
      <p>
        For an MCP server that drafts and checks KiCad boards, read about{" "}
        <a href="/software/fabplane--fabdesk#fabplane-tools">fabPlane’s two MCP servers</a>.
        One works on the circuit itself; the other manages parts lists and inventory.
      </p>
      <p>For firmware builds and circuit simulation, the <a href="/software/iterxlab--iterx-cli">Iterx MCP server</a> can check a module netlist and prepare fabrication files. These actions run through IterxAI’s tools and require a separate account.</p>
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
