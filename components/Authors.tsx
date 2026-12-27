import { authors, identity, neighbors } from "@/lib/source";
import { projects, projectCard } from "@/lib/catalog";
import { Schema } from "./Schema";
import { Cards } from "./Cards";
import AuthorMap from "./AuthorMap";
import { Icon, Connections } from "./Build";
export function Authors({ slug }: { slug?: string }) {
  const a = authors.find((x) => x.slug === slug);
  if (a)
    return (
      <article className="wrap detail makers">
        <Schema
          path={a.href}
          objects={[
            {
              ...identity(a.works[0]),
              subjectOf: a.works.map((p) => ({
                "@type": "WebPage",
                url: "https://shipatoms.com/projects/" + p.slug,
              })),
            },
          ]}
        />
        <nav className="trail">
          <a href="/">Home</a> / <a href="/authors">Author Map</a> / {a.name}
        </nav>
        <div className="intro">
          <small>
            {a.org ? "Organization" : "GitHub user"} · {a.works.length} indexed
          </small>
          <h1>{a.name}</h1>
          <p>{a.summary}</p>
          <a className="btn" href={"https://github.com/" + a.name}>
            <Icon kind="github" />
            GitHub profile
          </a>
        </div>
        <section>
          <h2>Projects</h2>
          <Cards items={a.works.map(projectCard)} />
        </section>
        <Connections p={a.works[0]} other />
      </article>
    );
  const nodes = authors.flatMap((a) =>
    a.works.map((p) => ({
      owner: a.name,
      name: p.name,
      slug: p.slug,
      peers: neighbors(p, true).map(({ q, why }): [string, string, string] => [
        q.slug,
        q.repo,
        why,
      ]),
    })),
  );
  return (
    <article className="wrap detail makers">
      <Schema
        path="/authors"
        objects={[
          {
            "@type": "CollectionPage",
            name: "Author Map",
            url: "https://shipatoms.com/authors",
          },
        ]}
      />
      <nav className="trail">
        <a href="/">Home</a> / Author Map
      </nav>
      <div className="intro">
        <small>
          {authors.length} owners · {projects.length} projects
        </small>
        <h1>Author Map</h1>
        <p>
          Follow a build to its GitHub owner and see which other projects share
          its hardware, tools or field. Ownership reflects the repository
          account. Contributors are credited upstream.
        </p>
      </div>
      <AuthorMap nodes={nodes} />
      <section id="directory">
        <h2>All authors</h2>
        <div className="registry">
          {authors.map((a) => (
            <div key={a.slug}>
              <a href={a.href}>{a.name}</a>
              {a.works.map((p) => (
                <a href={"/projects/" + p.slug} key={p.slug}>
                  {p.name}
                </a>
              ))}
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
