import { Breadcrumb } from "@/components/PageKit";
import NewsletterArt from "@/components/NewsletterArt";
import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { issues } from "@/lib/newsletter/issues";
import { Preview, Picks, ArchiveList } from "./Preview";
import { Arrow } from "@/components/Arrow";
export const metadata = pageInfo("/newsletter");
const benefits = [
  [
    "projects",
    "The weekly shortlist",
    "See what makers are building with AI, from pocket voice assistants to desktop robots.",
  ],
  [
    "software",
    "Parts and source files",
    "Check the exact board, open the repository and find the files you need to get started.",
  ],
  [
    "blog",
    "Two downloads to keep",
    "Confirm your email for a CSV project index you can filter by hardware or license, plus a Markdown tool guide.",
  ],
] as const;
export default function Page() {
  const [latest] = issues;
  return (
    <section className="wrap notes nl-home">
      <Breadcrumb>Field Notes</Breadcrumb>
      <Subscribe source="hero" />
      <h2 id="latest">Latest issue</h2>
      <Preview issue={latest} />
      <Picks slug={latest.slug} />
      <h2>Inside Field Notes</h2>
      <div className="nl-benefits">
        {benefits.map(([art, title, body]) => (
          <div key={art}>
            <NewsletterArt art={art} tile />
            <img
              loading="lazy"
              alt=""
              width="400"
              height="260"
              src={`/images/newsletter/feature-${art}.webp`}
            />
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        ))}
      </div>
      <div className="nl-row">
        <h2>{issues.length > 1 ? "Past issues" : "Issue archive"}</h2>
        <a href="/newsletter/archive">
          Open archive <Arrow />
        </a>
      </div>
      <ArchiveList />
      <Subscribe source="content" closing />
    </section>
  );
}
