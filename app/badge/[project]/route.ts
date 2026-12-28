import { bySlug } from "@/lib/sharing";
import { badge, artCache } from "@/lib/share-art";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ project: string }> },
) {
  const { project } = await params;
  const p = project.endsWith(".svg") && bySlug.get(project.slice(0, -4));
  if (!p) return new Response(null, { status: 404 });
  return new Response(
    badge(p.name, new URL(req.url).searchParams.get("theme") === "dark"),
    {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": artCache,
      },
    },
  );
}
