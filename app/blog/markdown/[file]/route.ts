import { base } from "@/lib";
import { posts, markdown } from "@/lib/blog";
export const dynamic = "force-static",
  dynamicParams = false;
export function generateStaticParams() {
  return posts.map(({ slug }) => ({ file: slug + ".md" }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const p = posts.find((x) => x.slug + ".md" === file)!;
  return new Response(markdown(p, base), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: "<" + base + p.href + '>; rel="canonical"',
      "X-Robots-Tag": "noindex",
    },
  });
}
