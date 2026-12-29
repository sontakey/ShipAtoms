import { ReadingLayout } from "./ReadingKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Scene } from "./Scene";
import { illustrationFor } from "@/lib/sceneFor";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { authors, identity, neighbors, owner, sources } from "@/lib/source";
import { projects, projectCard } from "@/lib/catalog";
import { Schema } from "./Schema";
import { Cards } from "./Cards";
import AuthorMap from "./AuthorMap";
import { Icon } from "./Icon";
import { profiles } from "@/lib/profiles";
import { Avatar } from "./Avatar";

type Author = (typeof authors)[number];
function peers(a: Author) {
  const seen = new Set<string>();
  return a.works
    .flatMap((p) => neighbors(p, true))
    .sort((a, b) => b.score - a.score)
    .filter(({ q }) => {
      const id = owner(q);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, 4)
    .map(({ q, why }) => ({ id: owner(q), repo: q.repo, slug: q.slug, why }));
}
export function Authors({ slug }: { slug?: string }) {
  const a = authors.find((x) => x.slug === slug);
  if (a) {
    const connected = peers(a);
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
        <Breadcrumb parent={["/authors", "Authors"]}>@{a.login}</Breadcrumb>
        <PageHero
          detail
          art="authors"
          portrait={<Avatar name={a.name} url={a.avatar_url} />}
          details={
            <div className="author-details">
              <small>
                {a.name} · {a.org ? "Organization" : "Individual"} · {a.field}
              </small>
              {a.bio && <p>{a.bio}</p>}
              {(a.location || a.company) && (
                <p>{[a.location, a.company].filter(Boolean).join(" · ")}</p>
              )}
              <div className="actions">
                <a href={a.html_url}>
                  <Icon kind="github" />
                  GitHub
                </a>
                {a.website && (
                  <a href={a.website}>
                    <Icon kind="website" />
                    {new URL(a.website).hostname}
                  </a>
                )}
                {a.twitter_username && (
                  <a href={"https://x.com/" + a.twitter_username}>
                    <Icon kind="twitter" />@{a.twitter_username}
                  </a>
                )}
                <a href={"/authors#owner-" + a.slug}>
                  <Icon kind="map" />
                  Show on map
                </a>
              </div>
              <small>
                {a.public_repos != null &&
                  a.public_repos + " public repositories · "}
                {a.followers != null &&
                  a.followers.toLocaleString("en-US") + " followers"}
              </small>
            </div>
          }
        >
          Projects by @{a.login}
        </PageHero>
        <ReadingLayout
          items={[
            ["projects", "Projects"],
            ...(connected.length ? [["peers", "Connected authors"]] : []),
          ]}
        >
          <section id="projects">
            <SectionHeading meta={a.works.length}>Projects</SectionHeading>
            <p>{a.summary}</p>
            <Cards items={a.works.map(projectCard)} />
          </section>
          {connected.length > 0 && (
            <section>
              <SectionHeading id="peers">Connected authors</SectionHeading>
              <div className="peer-grid">
                {connected.map((x, i) => (
                  <div key={x.id}>
                    <Scene art={illustrationFor(i)} />
                    <a href={"/authors/" + x.id}>@{x.repo.split("/")[0]}</a>
                    <strong>
                      <a href={"/projects/" + x.slug}>{x.repo.split("/")[1]}</a>
                    </strong>
                    {x.why}
                  </div>
                ))}
              </div>
            </section>
          )}
        </ReadingLayout>
      </article>
    );
  }
  const nodes = authors.map((a) => ({
    id: a.slug,
    name: a.name,
    handle: a.login,
    avatar: a.avatar_url,
    bio: a.bio || a.summary,
    field: a.field,
    org: a.org,
    location: a.location,
    website: a.website,
    works: a.works.map((p) => ({ name: p.name, slug: p.slug })),
    peers: peers(a),
    keywords: [
      ...new Set(
        a.works.flatMap((p) => [
          ...p.chips,
          ...(profiles[p.slug]?.hardwareAndRequirements.supportedHardware ||
            []),
          ...sources[p.slug].mentions,
          ...sources[p.slug].boards,
          p.hardware_type || "",
          p.category,
        ]),
      ),
    ].join(" "),
  }));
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
      <Breadcrumb>Author Map</Breadcrumb>
      <div className="intro mapTitle">
        <PageHero
          art="authors"
          summary={
            <>
              {" "}
              Explore {authors.length} GitHub accounts behind {projects.length}{" "}
              projects. Select a node to trace shared hardware and tools.{" "}
            </>
          }
        >
          Author Map
        </PageHero>
      </div>
      <AuthorMap nodes={nodes} />
      <section id="directory">
        <SectionHeading meta={authors.length}>All authors</SectionHeading>
        {Array.from({ length: Math.ceil(authors.length / 24) }, (_, i) => {
          const group = authors.slice(i * 24, (i + 1) * 24);
          return (
            <details
              key={group[0].slug}
              className="directory-batch"
              open={i === 0}
            >
              <summary>
                <strong>
                  Authors {i * 24 + 1}–{i * 24 + group.length}
                </strong>
                <span>
                  @{group[0].login} – @{group[group.length - 1].login}
                </span>
              </summary>
              <div className="registry">
                {group.map((a) => (
                  <div key={a.slug}>
                    <a href={a.href} className="author-link">
                      <Avatar name={a.name} url={a.avatar_url} lazy />
                      <span>
                        <strong>{a.name}</strong>@{a.login}
                      </span>
                    </a>
                    <p>{a.bio || a.summary}</p>
                    {a.works.map((p) => (
                      <a href={"/projects/" + p.slug} key={p.slug}>
                        {p.name}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </details>
          );
        })}
      </section>
    </article>
  );
}
