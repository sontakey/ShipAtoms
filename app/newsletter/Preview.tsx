import NewsletterArt from "@/components/NewsletterArt";
import { issues, issuePath } from "@/lib/newsletter/issues";
import { Arrow } from "@/components/Arrow";

const first = "2026-12-27-field-notes-01";
const second = "2026-12-28-field-notes-02";
export function Cover({ slug }: { slug: string }) {
  return (
    <div
      className="nl-cover"
      role={slug === first ? "img" : undefined}
      aria-label={
        slug === first
          ? "M5Stack StackChan on a miniature display stage"
          : slug === second
            ? "Microduck, a small biped robot from Pollen Robotics"
            : undefined
      }
    >
      {slug === first && <NewsletterArt art="cover" />}
      <img
        loading="lazy"
        alt=""
        width="1200"
        height="900"
        src={
          slug === second
            ? "/images/newsletter/fn02-microduck.jpg"
            : `/images/newsletter/${slug === first ? "cover" : "stage"}.webp`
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
export function Picks({ slug }: { slug: string }) {
  if (slug !== first && slug !== second) return null;
  return (
    <div className="nl-picks">
      <a href="/projects/openai--openai-live-esp32">
        <span className="nl-robot">
          <NewsletterArt art="robots" />
          <img
            loading="lazy"
            src="/images/newsletter/feature-robots.webp"
            width="400"
            height="400"
            alt=""
          />
        </span>
        <div>
          <small>Voice interface</small>
          <h3>OpenAI Live for ESP32</h3>
          <p>Pair spoken replies with live captions on a tiny screen.</p>
          <strong>
            Explore project <Arrow />
          </strong>
        </div>
      </a>
      <a href="/products/seeed-studio-xiao-esp32s3">
        <img
          loading="lazy"
          src="/products/seeed-studio-xiao-esp32s3.webp"
          width="400"
          height="400"
          alt=""
        />
        <div>
          <small>Development board</small>
          <h3>Seeed Studio XIAO ESP32S3</h3>
          <p>Check the pins and memory before shrinking your case.</p>
          <strong>
            View board <Arrow />
          </strong>
        </div>
      </a>
    </div>
  );
}
export function ArchiveList() {
  const past = issues.slice(1);
  return (
    <div className="nl-index">
      {(past.length ? past : issues).map((issue) => (
        <a href={issuePath(issue.slug)} key={issue.slug}>
          <Cover slug={issue.slug} />
          <div>
            <small>
              Issue {issue.number} / {issue.date}
            </small>
            <h3>{issue.title}</h3>
          </div>
          <Arrow />
        </a>
      ))}
    </div>
  );
}
