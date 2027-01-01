import { ReadingLayout } from "./ReadingKit";
import { Schema } from "./Schema";
import { DetailIntro, Breadcrumb, SectionNav, RepositoryOwner } from "./PageKit";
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
          p.repo
            ? [
                {
                  "@type": "SoftwareSourceCode",
                  codeRepository: "https://github.com/" + p.repo,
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
      <DetailIntro
        title={p.name}
        context={
          !p.repo && (
            <RepositoryOwner
              href="https://www.iterx.ai/en/about"
              name="About IterxAI"
              avatar={
                <img
                  src="/card-media/iterx-cli.webp"
                  width={112}
                  height={24}
                  alt="IterxAI"
                />
              }
            />
          )
        }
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
      />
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
