import { award } from "@/lib/top";
import { CodeBlock } from "./CodeBlock";
export function TopBadge({
  slug,
  week,
  name,
}: {
  slug: string;
  week: string;
  name: string;
}) {
  const { path, label, markdown } = award(week, slug);
  return (
    <div className="my-4 min-w-0">
      <img
        src={path}
        alt={label}
        loading="lazy"
        width="302"
        height="42"
        className="block max-w-full h-auto"
      />
      <details className="mt-2 min-w-0">
        <summary className="cursor-pointer">
          <span style={{ textTransform: "none" }}>Badge for {name}</span>
        </summary>
        <CodeBlock label="README Markdown" text={markdown} />
      </details>
    </div>
  );
}
