import { ProjectSetup } from "./ProjectSetup";
import { setupFor } from "@/lib/projectSetup";
import { SectionHeading } from "@/components/LibraryKit";
import { projects } from "@/lib/catalog";
import type { ProjectProfile } from "@/lib/profiles";
const names = new Map<string, string | null>();
for (const p of projects) {
  for (const key of [p.repo, p.name]) {
    const name = key.toLowerCase();
    names.set(name, names.has(name) ? null : p.slug);
  }
}
const pattern = new RegExp(
  "(?<![\\w/-])(" +
    [...names.keys()]
      .filter(
        (k) =>
          names.get(k) &&
          k.length >= 3 &&
          !/^(home|watch|matter|open|print|platform|firmware|display|python|arduino|esp32|robot|marlin firmware)$/i.test(
            k,
          ),
      )
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")(?![\\w/-])",
  "gi",
);
function context(text: string, slug: string) {
  const linked = new Set([slug]);
  return text.split(pattern).map((part, i) => {
    const target = i % 2 ? names.get(part.toLowerCase()) : null;
    if (!target || linked.has(target)) return part;
    linked.add(target);
    return (
      <a key={i} href={"/projects/" + target}>
        {part}
      </a>
    );
  });
}
function list(items: string[]) {
  return (
    <ul>
      {items.map((text, i) => (
        <li key={i}>{text}</li>
      ))}
    </ul>
  );
}
export function RichProfile({
  profile: r,
  slug,
}: {
  profile: ProjectProfile;
  slug: string;
}) {
  const guide = setupFor(slug);
  const h = r.hardwareAndRequirements;
  return (
    <div className="profileText">
      <section id="bench">
        <SectionHeading>What it does</SectionHeading>
        {r.overview.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </section>
      {slug === "seemoo-lab--openhaystack" && (
        <section>
          <SectionHeading>From a radio signal to a map</SectionHeading>
          {r.howItWorks.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <figure style={{ marginInline: 0 }}>
            <img
              src="/projects/seemoo-lab--openhaystack-overview.webp"
              width="492"
              height="310"
              loading="lazy"
              style={{ maxWidth: "100%", height: "auto", background: "white" }}
              alt="A nearby device relays an encrypted location to the owner through Apple’s servers"
            />
            <figcaption>
              Network diagram by{" "}
              <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/FindMyOverview.png">
                SEEMOO
              </a>
              .
            </figcaption>
          </figure>
          <p>
            These simple beacons have no speaker or built-in alert. We have not
            verified whether they trigger{" "}
            <a href="https://support.apple.com/en-us/119874">
              Apple’s unwanted-tracking alerts
            </a>
            . Never count on an alert to warn someone.
          </p>
        </section>
      )}
      <details className="supplement">
        <summary>Features and architecture</summary>
        <section id="features">
          <SectionHeading>Key features</SectionHeading>
          <div className="bench">
            {r.features.map(({ title, detail }, i) => (
              <div key={i}>
                <h3>{title}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
        </section>
        {slug !== "seemoo-lab--openhaystack" && (
          <section id="architecture">
            <SectionHeading>How it works</SectionHeading>
            {r.howItWorks.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </section>
        )}
      </details>
      <section id="requirements">
        <SectionHeading>Hardware & prerequisites</SectionHeading>
        <div className="bench">
          <div>
            <h3>Supported hardware & tools</h3>
            {list(h.supportedHardware)}
          </div>
          <div>
            <h3>Before you start</h3>
            {list(h.prerequisites)}
          </div>
        </div>
        <p>{h.notes}</p>
      </section>
      {guide ? (
        <ProjectSetup guide={guide} />
      ) : (
        <section id="setup">
          <SectionHeading>Setup & usage</SectionHeading>
          <ol>
            {r.setupAndUsage.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </section>
      )}
      {slug === "seemoo-lab--openhaystack" && (
        <figure style={{ marginInline: 0 }}>
          <img
            src="/projects/seemoo-lab--openhaystack-setup.webp"
            width="880"
            height="654"
            loading="lazy"
            style={{ width: "100%", height: "auto" }}
            alt="BBC micro:bit connected by USB to a Mac running OpenHaystack"
          />
          <figcaption>
            SEEMOO’s{" "}
            <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/Setup.jpg">
              micro:bit setup
            </a>
            . The{" "}
            <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/Icon/OpenHaystackIcon.png">
              icon
            </a>{" "}
            and{" "}
            <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/OpenHaystack-Screenshot.png">
              app screenshot
            </a>{" "}
            are also from SEEMOO.
          </figcaption>
          <p>
            Read Heinrich et al.,{" "}
            <a href="https://doi.org/10.2478/popets-2021-0045">
              Who Can Find My Devices?
            </a>{" "}
            (PoPETs 2021). OpenHaystack is independent of Apple and has no Apple
            endorsement. For commercial accessories, see{" "}
            <a href="https://developer.apple.com/find-my/">
              Apple’s Find My network program
            </a>
            .
          </p>
        </figure>
      )}
      <details className="supplement">
        <summary>Use cases, alternatives and limitations</summary>
        <section id="uses">
          <SectionHeading>Use cases</SectionHeading>
          {list(r.useCases)}
        </section>
        <section id="alternatives">
          <SectionHeading>Alternatives & ecosystem</SectionHeading>
          <p>{context(r.alternatives, slug)}</p>
        </section>
        <section id="limitations">
          <SectionHeading>Limitations & tradeoffs</SectionHeading>
          {list(r.limitations)}
        </section>
      </details>
    </div>
  );
}
