import { files } from "@/lib/public-catalog";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return files.map(({ file }) => ({ file }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params,
    f = files.find((x) => x.file === file)!;
  return new Response(f.body, {
    headers: {
      "Content-Type": f.type + "; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + file + '"',
    },
  });
}
