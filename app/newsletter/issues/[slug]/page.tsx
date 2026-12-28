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
      <Breadcrumb parent={["/newsletter/archive", "Field Notes archive"]}>Issue {i.number}</Breadcrumb>
      <div className="note-card">
        <Cover slug={i.slug} />
        <div>
          <small>
            ISSUE {i.number} / {i.date}
          </small>
          <h1>{i.title}</h1>
          <p>{i.intro}</p>
        </div>
      </div>
      {i.entries.map(([href, title, body]) => (
        <section key={href}>
          <h2>
            <a href={href}>{title}</a>
          </h2>
          <p>{body}</p>
        </section>
      ))}
      <Subscribe source="article" closing />
    </article>
  );
}
