import { context } from "@/lib/hacker";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const body = context(slug);
  if (!body) return new Response("Unknown product", { status: 404 });
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `inline; filename="${slug}-AGENTS.md"`,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
