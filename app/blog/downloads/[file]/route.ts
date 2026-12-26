import { downloads } from "@/lib/blog/downloads";
export const dynamic = "force-static",
  dynamicParams = false;
export function generateStaticParams() {
  return downloads.map(({ file }) => ({ file }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const d = downloads.find((x) => x.file === file)!;
  return new Response(d.body, {
    headers: {
      "Content-Type":
        (d.format === "JSON"
          ? "application/json"
          : d.format === "CSV"
            ? "text/csv"
            : "text/markdown") + "; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + d.file + '"',
      "X-Robots-Tag": "noindex",
    },
  });
}
