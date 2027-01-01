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
  const haystack = slug === "seemoo-lab--openhaystack";
  const h = r.hardwareAndRequirements;
  return (
    <div className={haystack ? "profileText openHaystack" : "profileText"}>
      <section id="bench">
        <SectionHeading>What it does</SectionHeading>
        {r.overview.map((t, i) => (
          <p key={i}>{t}</p>
        ))}
      </section>
      {haystack && (
        <section id="architecture">
          <SectionHeading>From a radio signal to a map</SectionHeading>
          <p>
            Think of the public key as a lock anyone can close. Only the
            matching private key can unlock the location report.
          </p>
          <ol>
            {r.howItWorks.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ol>
          <figure>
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
        </section>
      )}
      <details className="supplement">
        <summary>
          {haystack ? "Technical details" : "Features and architecture"}
        </summary>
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
        {!haystack && (
          <section id="architecture">
            <SectionHeading>How it works</SectionHeading>
            {r.howItWorks.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </section>
        )}
      </details>
      <section id="requirements">
        <SectionHeading>
          {haystack ? "What you need" : "Hardware & prerequisites"}
        </SectionHeading>
        <div className="bench">
          <div>
            <h3>
              {haystack ? "Parts and software" : "Supported hardware & tools"}
            </h3>
            {list(h.supportedHardware)}
          </div>
          <div>
            <h3>{haystack ? "Board compatibility" : "Before you start"}</h3>
            {list(h.prerequisites)}
          </div>
        </div>
        {haystack && <h3>macOS and report access</h3>}
        <p>{h.notes}</p>
        {haystack && (
          <p>
            The README describes an older Apple Mail plug-in for macOS 13 and
            earlier. The newer, unreleased source uses a Find My token from
            Keychain by default. The app calls it Search Party Token. It expires
            periodically. Avoid unofficial binaries and keep Mac security
            protections enabled.
          </p>
        )}
      </section>
      {guide ? (
        <ProjectSetup guide={guide} />
      ) : (
        <section id="setup">
          <SectionHeading>
            {haystack ? "Try it with your backpack" : "Setup & usage"}
          </SectionHeading>
          <ol>
            {r.setupAndUsage.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </section>
      )}
      {haystack && (
        <>
          <figure>
            <img
              src="/projects/seemoo-lab--openhaystack-setup.webp"
              width="880"
              height="654"
              loading="lazy"
              style={{ width: "100%", height: "auto" }}
              alt="BBC micro:bit connected by USB to a Mac running OpenHaystack"
            />
            <figcaption>
              A BBC micro:bit v1 connected to a Mac by USB.{" "}
              <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/Setup.jpg">
                Photo by SEEMOO
              </a>
              .
            </figcaption>
          </figure>
          <section id="limitations">
            <SectionHeading>Limits and privacy</SectionHeading>
            {list(r.limitations)}
            <p>
              These simple beacons have no speaker or built-in alert. We have
              not verified whether they trigger{" "}
              <a href="https://support.apple.com/en-us/119874">
                Apple’s unwanted-tracking alerts
              </a>
              . Never count on an alert to warn someone.
            </p>
          </section>
          <section>
            <SectionHeading>Research and credits</SectionHeading>
            <p>
              Read Heinrich et al.,{" "}
              <a href="https://doi.org/10.2478/popets-2021-0045">
                Who Can Find My Devices?
              </a>{" "}
              (PoPETs 2021). OpenHaystack is independent of Apple and has no
              Apple endorsement. For commercial accessories, see{" "}
              <a href="https://developer.apple.com/find-my/">
                Apple’s Find My network program
              </a>
              .
            </p>
            <p>
              OpenHaystack{" "}
              <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/Icon/OpenHaystackIcon.png">
                icon
              </a>{" "}
              and{" "}
              <a href="https://github.com/seemoo-lab/openhaystack/blob/main/Resources/OpenHaystack-Screenshot.png">
                app screenshot
              </a>{" "}
              by SEEMOO, TU Darmstadt.
            </p>
          </section>
        </>
      )}
      <details className="supplement">
        <summary>
          {haystack
            ? "Use cases and alternatives"
            : "Use cases, alternatives and limitations"}
        </summary>
        <section id="uses">
          <SectionHeading>Use cases</SectionHeading>
          {list(r.useCases)}
        </section>
        <section id="alternatives">
          <SectionHeading>Alternatives & ecosystem</SectionHeading>
          <p>{context(r.alternatives, slug)}</p>
        </section>
        {!haystack && (
          <section id="limitations">
            <SectionHeading>Limitations & tradeoffs</SectionHeading>
            {list(r.limitations)}
          </section>
        )}
      </details>
    </div>
  );
}
