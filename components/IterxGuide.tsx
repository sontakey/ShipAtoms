import { ReadingLayout } from "./ReadingKit";
import { Schema } from "./Schema";
import { PageHero, Breadcrumb, SectionNav } from "./PageKit";
import { Panel } from "./LibraryKit";
import { Photo } from "./Photo";
import { iterxPages } from "@/lib/iterx";

export function IterxGuide({
  slug,
  sections,
  sources,
}: {
  slug: string;
  sections: [string, string, React.ReactNode][];
  sources: [string, string][];
}) {
  const p = iterxPages.find((x) => x.slug === slug)!;
  return (
    <article className="wrap blockpad illustrated">
      <Schema
        path={p.href}
        objects={
          p.license.length
            ? [
                {
                  "@type": "SoftwareSourceCode",
                  codeRepository: "https://github.com/iterxlab/iterx-cli",
                  license: "https://www.apache.org/licenses/LICENSE-2.0",
                },
              ]
            : [{ "@type": "Article" }]
        }
      />
      <Breadcrumb
        parent={[
          "/" + p.section,
          p.section === "software" ? "Software" : "Products",
        ]}
      >
        {p.name}
      </Breadcrumb>
      <PageHero
        detail
        art="featured-software"
        summary={p.summary}
        media={
          <Photo
            priority
            src={p.image}
            alt={p.alt}
            caption={
              <a href={"https://www.iterx.ai/images/" + p.source}>
                Official{" "}
                {p.section === "products" ? "hardware reference" : "image"} from
                IterxAI
              </a>
            }
          />
        }
      >
        {p.name}
      </PageHero>
      <ReadingLayout
        items={[
          ...sections.map(([id, title]): [string, string] => [id, title]),
          ["sources", "Sources"],
        ]}
      >
        {sections.map(([id, title, body]) => (
          <Panel key={id} id={id} title={title}>
            {body}
          </Panel>
        ))}
        <Panel id="sources" title="Sources">
          <p>
            Checked January 1, 2027 against published documentation. ShipAtoms
            has not tested this product.
          </p>
          <ul>
            {sources.map(([label, url]) => (
              <li key={url}>
                <a href={url}>{label}</a>
              </li>
            ))}
          </ul>
        </Panel>
        <SectionNav label="Related IterxAI guides">
          {iterxPages
            .filter((x) => x !== p)
            .map((x) => (
              <a key={x.href} href={x.href}>
                {x.name}
              </a>
            ))}
          <a href="/guides/vibe-hardware">Vibe hardware</a>
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
