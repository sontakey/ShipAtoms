import { Scene } from "@/components/Scene";
import Subscribe from "@/components/Subscribe";
import { pageInfo } from "@/lib";
export const metadata = pageInfo("/newsletter");
export default function Page() {
  return (
    <section className="wrap notes">
      <small>WEEKLY NEWSLETTER / SHIPATOMS</small>
      <h1><Scene eager variant="banner" art="newsletter">Field Notes</Scene></h1>
      <p>
        One hardware question each week, a handful of open projects and a test
        you can run at your bench.
      </p>
      <Subscribe source="hero" />
      <div className="notes-grid">
        <div>
          <h2>In every issue</h2>
          <p>
            Follow a build from firmware to enclosure. See which board the
            author used, where the files live and what to check before buying
            parts.
          </p>
          <a href="/newsletter/archive">Read the public archive</a>
        </div>
        <div>
          <h2>When you confirm</h2>
          <p>
            Download the project index as a CSV to filter by hardware and
            license. Save the Markdown tool guide alongside your build notes.
          </p>
        </div>
      </div>
    </section>
  );
}
