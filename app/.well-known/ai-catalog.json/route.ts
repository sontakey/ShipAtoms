import manifest from "@/server.json";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    {
      specVersion: "1.0",
      host: {
        identifier: "https://shipatoms.com",
        displayName: "ShipAtoms",
        documentationUrl: manifest.websiteUrl,
      },
      entries: [
        {
          identifier: "urn:air:shipatoms.com:mcp:catalog",
          type: "application/mcp-server-card+json",
          url: "https://shipatoms.com/api/mcp/server-card",
          displayName: manifest.title,
          description: manifest.description,
        },
      ],
    },
    {
      headers: {
        "Content-Type": "application/ai-catalog+json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET",
        "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
        "Access-Control-Expose-Headers": "ETag",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
}
