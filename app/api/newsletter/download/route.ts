import { projects, tools } from "@/lib/catalog";
const quote = (value = "") =>
  '"' + value.replace(/^[\s]*[=+@-]/, "'$&").replaceAll('"', '""') + '"';
export function GET(req: Request) {
  const guide = new URL(req.url).searchParams.has("tools");
  const body = guide
    ? [
        "# ShipAtoms tool guide",
        ...tools.map(
          (t) => "## [" + t.name + "](" + t.url + ")\n\n" + t.summary,
        ),
      ].join("\n\n")
    : [
        "Project,Hardware,License,Repository",
        ...projects.map((p) =>
          [p.name, p.hardware_type, p.license, p.url].map(quote).join(","),
        ),
      ].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": guide
        ? "text/markdown; charset=utf-8"
        : "text/csv; charset=utf-8",
      "Content-Disposition":
        "attachment; filename=shipatoms-" +
        (guide ? "tools.md" : "projects.csv"),
      "X-Robots-Tag": "noindex",
    },
  });
}
