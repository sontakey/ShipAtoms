import manifest from "@/server.json";
export const dynamic = "force-static";
export function GET() {
  const card = {
    ...manifest,
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    remotes: manifest.remotes.map((remote) => ({
      ...remote,
      supportedProtocolVersions: ["2025-11-25", "2025-06-18", "2025-03-26"],
    })),
  };
  return Response.json(card, {
    headers: {
      "Content-Type": "application/mcp-server-card+json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
      "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
      "Access-Control-Expose-Headers": "ETag",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
