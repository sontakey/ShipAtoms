import { Questions, SectionHeading } from "./LibraryKit";
import { Table } from "./Table";

type Answers = readonly (readonly [string, string])[];

export function faqSchema(items: Answers) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(([name, text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
    })),
  };
}

export function BuildReference({ title, headers, rows, items, children }: {
  title: string;
  headers: string[];
  rows: string[][];
  items: Answers;
  children: React.ReactNode;
}) {
  const destinations = new Map(rows.map(row => [row[0], row.at(-1)!]));
  return (
    <section className="blockpad">
      <SectionHeading>{title}</SectionHeading>
      <small>Updated <time dateTime="2026-12-28">28 Dec 2026</time></small>
      <Table stackOnMobile id="build-comparison" headers={headers}
        rows={rows.map(row => row.slice(0, -1))}
        renderCell={text => destinations.has(text) ? <a href={destinations.get(text)}>{text}</a> : text} />
      <SectionHeading>Frequently asked questions</SectionHeading>
      <Questions items={items} expanded />
      {children}
    </section>
  );
}
