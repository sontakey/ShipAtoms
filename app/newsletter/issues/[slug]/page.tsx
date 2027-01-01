import { EditorialDates } from "@/components/EditorialDates";
import { Schema } from "@/components/Schema";
import { Breadcrumb } from "@/components/PageKit";
import { Cover } from "../../Preview";
import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { issues, issuePath } from "@/lib/newsletter/issues";
import { notFound } from "next/navigation";
export const dynamicParams = false;
export function generateStaticParams() {
  return issues.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  return pageInfo(issuePath((await params).slug));
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const i = issues.find((x) => x.slug === slug) ?? notFound();
  return (
    <article className="wrap notes issue">
      <Schema path={issuePath(i.slug)} />
      <Breadcrumb parent={["/newsletter/archive", "Field Notes archive"]}>Issue {i.number}</Breadcrumb>
      <div className="note-card">
        <Cover slug={i.slug} />
        <div>
          <small>
            ISSUE {i.number} / <EditorialDates label={i.date} path={issuePath(i.slug)} />
          </small>
          <h1>{i.title}</h1>
          <p>{i.intro}</p>
        </div>
      </div>
      {i.entries.map(([href, title, body], n) => {
        const m = i.media?.[n];
        return (
          <section key={href + n} className={m ? "issue-feature" : undefined}>
            {m && (
              <>
                <small className="issue-label">{m.label}</small>
                <a className="issue-image" href={href}>
                  <img loading={n < 2 ? "eager" : "lazy"} src={m.image} width="1056" height="512" alt={m.alt} />
                </a>
              </>
            )}
            <h2>
              <a href={href}>{title}</a>
            </h2>
            <p>{body}</p>
            {m && (
              <p className="issue-links">
                <a href={href}>ShipAtoms page</a>
                <a href={m.source} rel="noopener">Original source on GitHub</a>
                <a href={m.daily}>Daily Five notes</a>
              </p>
            )}
          </section>
        );
      })}
      {i.media && (
        <section className="issue-share">
          <h2>Share this issue</h2>
          <p>
            Know someone who builds hardware? Send them this issue, or subscribe to get the next Field Notes on Monday.
          </p>
          <p className="issue-links">
            <a href={issuePath(i.slug)}>Link to this issue</a>
            <a href="/newsletter">Subscribe to Field Notes</a>
            <a href="/newsletter/archive">All issues</a>
          </p>
        </section>
      )}
      <Subscribe source="article" closing />
    </article>
  );
}
