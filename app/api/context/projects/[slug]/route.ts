import { projectContext } from "@/lib/buildPacks";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const body = projectContext(slug);
  if (!body) return new Response("Unknown project", { status: 404 });
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `inline; filename="${slug}-build-pack.md"`,
      "Access-Control-Allow-Origin": "*",
    },
  });
}
