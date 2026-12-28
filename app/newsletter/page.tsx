import { Schema } from "@/components/Schema";
import { Breadcrumb } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { issues, issuePath } from "@/lib/newsletter/issues";
import { Cover } from "./Preview";
import { Arrow } from "@/components/Arrow";
export const metadata = pageInfo("/newsletter");

export default function Page() {
  const [latest] = issues;
  return (
    <section className="wrap notes nl-home">
      <Schema path="/newsletter" />
      <Breadcrumb>Field Notes</Breadcrumb>
      <Subscribe source="hero" />
      <div className="delivery-route">
        {[
          [
            "Confirm your address",
            "Use the link in your inbox within 48 hours.",
          ],
          [
            "Get the starter files",
            "Download the CSV project index and Markdown tool guide.",
          ],
          [
            "Pick a build",
            "Every Monday, open a fresh shortlist and try a bench test.",
          ],
        ].map(([title, copy], i) => (
          <div key={title}>
            <span>0{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="nl-row" id="latest">
        <h2>Inside the latest issue</h2>
        <a href="/newsletter/archive">
          All issues <Arrow />
        </a>
      </div>
      <article className="dispatch-proof">
        <div className="dispatch-meta">
          <small>Field Notes / No. {latest.number}</small>
          <time>{latest.date}</time>
        </div>
        <div className="dispatch-spread">
          <Cover slug={latest.slug} />
          <div>
            <h2>{latest.title}</h2>
            <p>{latest.intro}</p>
            <ol>
              {latest.entries.slice(0, 3).map(([href, title], i) => (
                <li key={href}>
                  <a href={href}>
                    <span>0{i + 1}</span>
                    {title}
                    <Arrow />
                  </a>
                </li>
              ))}
            </ol>
            <ActionLink primary href={issuePath(latest.slug)}>
              Read the full issue <Arrow />
            </ActionLink>
          </div>
        </div>
      </article>
      <Subscribe source="content" closing />
    </section>
  );
}
