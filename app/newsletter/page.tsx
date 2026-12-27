import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
import { issues } from "@/lib/newsletter/issues";
import { Preview } from "./Preview";
import { Arrow } from "@/components/Arrow";
export const metadata = pageInfo("/newsletter");
export default function Page() {
  const [latest, ...past] = issues;
  return (
    <section className="wrap notes nl-home">
      <Subscribe source="hero" />
      <div className="nl-row">
        <h2>Latest issue</h2>
        <a href="/newsletter/archive">
          Archive <Arrow />
        </a>
      </div>
      <Preview issue={latest} />
      {latest.slug === "2026-12-27-field-notes-01" && (
        <div className="nl-picks">
          <a href="/projects/openai--openai-live-esp32">
            <img
              loading="lazy"
              src="/projects/openai--openai-live-esp32.webp"
              alt=""
              width="90"
              height="72"
            />
            <div>
              <small>Voice interface</small>OpenAI Live for ESP32
            </div>
            <Arrow />
          </a>
          <a href="/products/seeed-studio-xiao-esp32s3">
            <img
              loading="lazy"
              src="/products/seeed-studio-xiao-esp32s3.webp"
              alt=""
              width="90"
              height="72"
            />
            <div>
              <small>Development board</small>Seeed Studio XIAO ESP32S3
            </div>
            <Arrow />
          </a>
        </div>
      )}
      {past.length > 0 && (
        <>
          <h2>Past issues</h2>
          {past.map((issue) => (
            <Preview key={issue.slug} issue={issue} />
          ))}
        </>
      )}
      <h2>Inside Field Notes</h2>
      <div className="nl-benefits">
        <div>
          <small>01 / Projects</small>
          <h3>See how it works</h3>
          <p>
            Go straight to the source files, from firmware for a talking robot
            to the case you can print for it.
          </p>
        </div>
        <div>
          <small>02 / Bench test</small>
          <h3>Try it yourself</h3>
          <p>
            Each week brings one practical question. What happens if you cut the
            Wi-Fi mid-sentence?
          </p>
        </div>
        <div>
          <small>03 / Downloads</small>
          <h3>Keep the toolkit</h3>
          <p>
            Confirm your email to unlock a CSV project index you can filter by
            board or license, plus a Markdown tool guide.
          </p>
        </div>
      </div>
      <Subscribe source="content" />
    </section>
  );
}
