import { MerchantLink } from "@/components/MerchantLink";
import { ReadingLayout } from "./ReadingKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Scene } from "./Scene";
import { illustrationFor } from "@/lib/sceneFor";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { authors, identity } from "@/lib/source";
import { projects, projectCard } from "@/lib/catalog";
import { Schema } from "./Schema";
import { Cards } from "./Cards";
import AuthorMap, { AuthorBatch } from "./AuthorMap";
import { Icon } from "./Icon";
import { Avatar } from "./Avatar";

import { authorNodes, peers } from "@/lib/authorNodes";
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
                  <MerchantLink href={a.website} name={a.slug} placement="card">
                    <Icon kind="website" />
                    {new URL(a.website).hostname}
                  </MerchantLink>
                )}
                {a.twitter_username && (
                  <a href={"https://x.com/" + a.twitter_username}>
                    <Icon kind="twitter" />@{a.twitter_username}
                  </a>
                )}
                {a.slug === "josssphzhou" && <a href="/software/josssphzhou--unbolt">Unbolt exploded views</a>}
                {a.slug === "raspberrypi" && (
                  <a href="/collections/ai-underwater-robots">Underwater robots</a>
                )}
                {a.slug === "raspberrypi" && (
                  <a href="/collections/ai-precision-agriculture">Crop monitoring</a>
                )}
                {["marcel-licence", "shorepine"].includes(a.slug) && (
                  <a href="/collections/ai-audio-dsp">Audio &amp; DSP</a>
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
  const nodes = authorNodes();
  const lead = nodes.find((n) => n.id === "peng-zhihui")!;
  const preview = nodes.filter(
    (n, i) => i < 16 || n === lead || lead.peers.some((p) => p.id === n.id),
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
      <AuthorMap
        projects={projects.length}
        nodes={preview}
        total={nodes.length}
      >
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
                {i === 0 ? (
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
                ) : (
                  <AuthorBatch start={i * 24}>
                    {group.map((a) => (
                      <a key={a.slug} href={a.href} className="author-link">
                        {a.name} @{a.login}
                      </a>
                    ))}
                  </AuthorBatch>
                )}
              </details>
            );
          })}
        </section>
      </AuthorMap>
    </article>
  );
}
