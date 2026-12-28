import type { ReactNode } from "react";
export { CodeBlock } from "./CodeBlock";
import { ReadingNav } from "./ReadingNav";
import { CardGrid, SectionHeading, type Destination } from "./LibraryKit";

export function ReadingLayout({
  items,
  children,
  journal,
}: {
  items: string[][];
  children: ReactNode;
  journal?: boolean;
}) {
  return (
    <div className="reading-layout">
      <ReadingNav items={items} />
      <div className={journal ? "reading-body journal-copy" : "reading-body"}>
        {children}
      </div>
    </div>
  );
}

export function ReadingLinks({
  id,
  title,
  items,
  compact,
}: {
  id: string;
  title: string;
  items: Destination[];
  compact?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section className="reading-next" id={id}>
      <SectionHeading id={id + "-title"}>{title}</SectionHeading>
      <CardGrid compact={compact} items={items} />
    </section>
  );
}
