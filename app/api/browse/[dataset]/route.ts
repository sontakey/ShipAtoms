import { directory } from "@/lib";
import { hubs, match } from "@/lib/filters";
import { items } from "@/lib/unified";
import { authorNodes } from "@/lib/authorNodes";
import { packRows } from "@/lib/packRows";
import { leads, libraries } from "@/lib/finder-data";
import { listings } from "@/lib/sharing";

const sources: Record<string, () => unknown> = {
  ...Object.fromEntries(
    hubs.map((h) => [
      "collection-" + h.slug,
      () => items.filter((item) => match(item, h.filter)),
    ]),
  ),
  catalog: () => items,
  directory: () => directory,
  authors: authorNodes,
  packs: packRows,
  finder: () => ({ leads, libraries }),
  badges: () => listings.map(({ name, href, slug }) => ({ name, href, slug })),
};
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(sources).map((dataset) => ({ dataset }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ dataset: string }> },
) {
  const { dataset } = await params;
  if (!Object.hasOwn(sources, dataset))
    return new Response(null, { status: 404 });
  return Response.json(sources[dataset](), {
    headers: { "X-Robots-Tag": "noindex" },
  });
}
