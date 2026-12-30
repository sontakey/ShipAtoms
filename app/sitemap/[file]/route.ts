import { pages } from "@/lib";
import { mapSections, xml } from "@/lib/exports";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return mapSections.map((k) => ({ file: k + ".xml" }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  return xml(
    "urlset",
    "url",
    [
      ...pages.filter((p) => p.section + ".xml" === file).map((p) => p.href),
      ...(file === "static.xml" ? ["/new/feed.xml"] : []),
    ],
  );
}
