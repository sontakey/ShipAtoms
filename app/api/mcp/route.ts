import { tools } from "@/lib/hacker";
import { callLog } from "@/lib/mcp-log.mjs";
import { citation, citeMarkdown } from "@/lib/citation";
import { projectSource } from "@/lib/buildPacks";
import { checked } from "@/lib/spec";
import catalog from "@/data/catalog.json";
import trends from "@/data/trends.json";

const collections = {
  search_projects: citation("/directory", catalog.updated),
  get_project_context: citation("/directory", catalog.updated),
  get_board_pinout: citation("/pinouts", checked),
  search_hardware: citation("/products", checked),
  get_hardware_spec: citation("/products", checked),
  get_board_context: citation("/products", checked),
  search_software: citation("/software", catalog.updated),
  get_ai_hardware_trends: citation("/trends", trends.snapshot),
};
function resultCount(value: unknown) {
  if (value === undefined) return 0;
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") {
    if ("items" in value && Array.isArray(value.items))
      return value.items.length;
    if ("chooseSlug" in value && Array.isArray(value.chooseSlug))
      return value.chooseSlug.length;
  }
  return 1;
}
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
};
const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
const serverInfo = { name: "shipatoms", version: "1.0.0" };
// Human-readable titles for connector directories. Every tool reads only the
// bundled catalog, so none of them reaches an external service.
const titles: Record<keyof typeof tools, string> = {
  search_projects: "Search hardware projects",
  get_project_context: "Get project build context",
  search_hardware: "Search hardware products",
  get_hardware_spec: "Get hardware specifications",
  get_board_context: "Get board context",
  get_board_pinout: "Get board pinout",
  search_software: "Search software and firmware",
  get_ai_hardware_trends: "Get AI hardware trends",
};
const list = Object.entries(tools).map(
  ([name, { description, inputSchema }]) => ({
    name,
    title: titles[name as keyof typeof tools],
    description,
    inputSchema,
    annotations: {
      title: titles[name as keyof typeof tools],
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  }),
);
export function OPTIONS() {
  return new Response(null, { headers, status: 204 });
}
export function GET() {
  return Response.json(
    { serverInfo, versions, transport: "streamable-http", tools: list },
    { headers },
  );
}
export async function POST(req: Request) {
  let id: string | number | null = null;
  const error = (code: number, message: string, status = 200) =>
    Response.json(
      { jsonrpc: "2.0", id, error: { code, message } },
      { headers, status },
    );
  const ok = (result: unknown) =>
    Response.json({ jsonrpc: "2.0", id, result }, { headers });
  let body;
  try {
    body = await req.json();
  } catch {
    return error(-32700, "Parse error", 400);
  }
  if (
    body?.jsonrpc !== "2.0" ||
    typeof body.method !== "string" ||
    ("id" in body && !["number", "string"].includes(typeof body.id))
  )
    return error(-32600, "Invalid Request", 400);
  if (!("id" in body)) return new Response(null, { headers, status: 202 });
  id = body.id;
  const p = body.params;
  switch (body.method) {
    case "initialize":
      return ok({
        serverInfo,
        capabilities: { tools: { listChanged: false } },
        protocolVersion: versions.includes(p?.protocolVersion)
          ? p.protocolVersion
          : versions[0],
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: list });
    case "tools/call": {
      if (typeof p?.name !== "string" || !Object.hasOwn(tools, p.name)) {
        console.info(JSON.stringify(callLog("unknown", 0, null, true)));
        return error(-32602, "Unknown tool");
      }
      const name = p.name as keyof typeof tools;
      try {
        const value = tools[name].execute(p.arguments ?? {});
        const count = resultCount(value);
        let source = collections[name];
        if (typeof value === "string") {
          const slug = p.arguments.slug.trim();
          source =
            name === "get_project_context"
              ? projectSource(slug)
              : citation("/products/" + slug, checked);
        } else if (
          value &&
          typeof value === "object" &&
          "sourceUrl" in value &&
          "citationUrl" in value &&
          "sourceDate" in value &&
          typeof value.sourceUrl === "string" &&
          typeof value.citationUrl === "string" &&
          typeof value.sourceDate === "string"
        ) {
          const { sourceUrl, citationUrl, sourceDate } = value;
          source = { sourceUrl, citationUrl, sourceDate };
        }
        console.info(JSON.stringify(callLog(name, count, p.arguments)));
        return ok({
          _meta: source,
          isError: value === undefined,
          content: [
            {
              type: "text",
              text:
                typeof value === "string"
                  ? value
                  : (JSON.stringify(value) ??
                    "No matching record. Check the product slug or board name.\n" +
                      citeMarkdown(collections[name])),
            },
            ...(Array.isArray(value) && !count
              ? [{ type: "text", text: citeMarkdown(collections[name]) }]
              : []),
          ],
        });
      } catch {
        console.info(JSON.stringify(callLog(name, 0, null, true)));
        return error(
          -32602,
          "Invalid arguments. Check tools/list for the input schema.",
        );
      }
    }
    default:
      return error(-32601, "Method not found");
  }
}
