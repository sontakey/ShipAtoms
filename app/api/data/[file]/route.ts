import { endpoints, exportRows } from "@/lib";
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return endpoints.map((file) => ({ file }));
}
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const list = exportRows(file.split(".")[0]);
  if (file.endsWith(".json")) return Response.json(list);
  const rows = [Object.keys(list[0]), ...list.map((x) => Object.values(x))];
  return new Response(
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replaceAll('"', '""')
                .replace(/^([=+@-])/, "'$1") +
              '"',
          )
          .join(","),
      )
      .join("\r\n"),
    { headers: { "Content-Type": "text/csv; charset=utf-8" } },
  );
}
