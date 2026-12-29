export const dynamic = "force-static";
export function GET() {
  return new Response("v=MCPv1; k=ed25519; p=nT9GMWfFNxZgrfnMXZg2SileH5AjUCzd/heWWghYCMs=\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
