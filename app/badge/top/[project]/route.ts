import { edition, award } from "@/lib/top";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ project: string }> },
) {
  const { project } = await params;
  const week = new URL(request.url).searchParams.get("week");
  const list = await edition(week ?? undefined);
  const slug = project.slice(0, -4);
  if (
    !project.endsWith(".svg") ||
    !list?.items.some((item) => item.slug === slug)
  )
    return new Response(null, { status: 404 });
  const { label } = award(list.week, slug);
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="302" height="42" viewBox="0 0 302 42" role="img" aria-label="${label}">
 <rect x=".5" y=".5" width="301" height="41" rx="9" fill="#e0f8ec" stroke="#68957e"/>
 <g stroke="#315946" stroke-linejoin="round">
 <path fill="#ffc59e" d="M12 14l12-6 12 6-12 6z"/>
 <path fill="#8cdbb7" d="M12 14l12 6v14l-12-6z"/>
 <path fill="#74a48d" d="M24 20l12-6v14l-12 6z"/>
 </g>
 <g font-family="system-ui,sans-serif" fill="#183e30">
 <text x="48" y="17" font-size="13" font-weight="700">ShipAtoms Top 10</text>
 <text x="48" y="33" font-size="12">Week of ${list.week}</text>
 <text x="281" y="27" text-anchor="end" font-size="19" font-weight="700">#${list.items.findIndex((i) => i.slug === slug) + 1}</text>
 </g></svg>`,
    {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": week
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
