import { issues, issuePath } from "@/lib/newsletter/issues";
import { Arrow } from "@/components/Arrow";

export function Cover({ slug }: { slug: string }) {
  return (
    <div className="nl-cover">
      <img
        loading="lazy"
        alt=""
        width="420"
        height="300"
        src={
          slug === "2026-12-27-field-notes-01"
            ? "/products/m5stack-stackchan.webp"
            : "/images/newsletter/newsletter-bg-modal.webp"
        }
      />
    </div>
  );
}
export function Preview({ issue }: { issue: (typeof issues)[number] }) {
  return (
    <a className="note-card" href={issuePath(issue.slug)}>
      <Cover slug={issue.slug} />
      <div>
        <small>
          Issue {issue.number} / {issue.date}
        </small>
        <h2>{issue.title}</h2>
        <p>{issue.intro}</p>
        <strong>
          Read the issue <Arrow />
        </strong>
      </div>
    </a>
  );
}
