import { tools } from "@/lib/hacker";
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
};
const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
const serverInfo = { name: "shipatoms", version: "1.0.0" };
const list = Object.entries(tools).map(
  ([name, { description, inputSchema }]) => ({
    name,
    description,
    inputSchema,
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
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
      if (typeof p?.name !== "string" || !Object.hasOwn(tools, p.name))
        return error(-32602, "Unknown tool");
      try {
        const value = tools[p.name as keyof typeof tools].execute(
          p.arguments ?? {},
        );
        return ok({
          isError: value === undefined,
          content: [
            {
              type: "text",
              text:
                typeof value === "string"
                  ? value
                  : (JSON.stringify(value) ??
                    "No matching record. Check the product slug or board name."),
            },
          ],
        });
      } catch {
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
