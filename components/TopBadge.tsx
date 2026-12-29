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
    <details className="my-3 min-w-0">
      <summary className="cursor-pointer">README badge for {name}</summary>
      <img
        src={path}
        alt={label}
        loading="lazy"
        width="302"
        height="42"
        className="my-3 max-w-full h-auto"
      />
      <CodeBlock label="README Markdown" text={markdown} />
    </details>
  );
}
