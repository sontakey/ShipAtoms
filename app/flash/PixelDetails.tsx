import { CodeBlock } from "@/components/ReadingKit";
import { CardGrid, SectionHeading } from "@/components/LibraryKit";
import { projects, pixelShelves, appPath, type Project } from "@/lib/flash";

export const pixelSections = [
  ["about", "How it works"],
  ["controls", "Controls"],
  ["setup", "Requirements and setup"],
  ["build", "Build from source"],
  ["related", "Related apps"],
  ["credits", "Credits and license"],
];

export function PixelDetails({ app }: { app: Project }) {
  const shelf = pixelShelves.find(({ ids }) => ids.includes(app.slug));
  const related = (shelf?.ids ?? [])
    .filter((id) => id !== app.slug)
    .map((id) => projects[id]);
  const required = app.requirements ?? [];
  return (
    <>
      <section id="about">
        <SectionHeading>How it works</SectionHeading>
        <p>{app.about}</p>
        <a href={app.upstream}>See screenshots on App Pixels</a>
      </section>
      <section id="controls">
        <SectionHeading>Controls</SectionHeading>
        <p>{app.controls}</p>
      </section>
      <section id="setup">
        <SectionHeading>Requirements and setup</SectionHeading>
        <p>
          {required.length
            ? "You’ll need " + required.join(" · ") + "."
            : "Works offline without a microSD card."}{" "}
          Use the Waveshare ESP32-S3-Touch-AMOLED-1.8 with 16 MB flash and 8 MB
          PSRAM.
        </p>
        {app.setup?.length ? (
          <>
            <p>
              {!required.includes("WiFi") && "These settings are optional. "}
              Save the following lines as plain text on the microSD card.
              Replace the sample values, safely eject the card and restart the
              board.
            </p>
            <CodeBlock text={app.setup.join("\n")} label="/setup/setup.txt" />
            {app.setup.some((line) => line.startsWith("SSID=")) && (
              <p>
                Credentials are readable on the card. Use your own values and
                remove the file before sharing the card.
              </p>
            )}
          </>
        ) : (
          <p>This app does not require a setup.txt file.</p>
        )}
        <a href="/how-to-flash/waveshare-amoled18">
          Waveshare USB and recovery guide
        </a>
      </section>
      <section id="build">
        <SectionHeading>Build from source</SectionHeading>
        <p>
          Install Git, Python 3.9 or newer and Arduino CLI 1.6.1. In a ShipAtoms
          checkout run the{" "}
          <a href="https://github.com/sontakey/ShipAtoms/blob/main/scripts/build-app-pixels.py">
            build script
          </a>{" "}
          below. It checks out the pinned revision and installs ESP32 core
          3.3.13 and its libraries in an isolated directory. Build paths and
          dates are embedded, so a local build can have a different checksum.
        </p>
        <CodeBlock
          label="Terminal"
          text={"python3 scripts/build-app-pixels.py " + app.slug}
        />
        <p>
          Use the merged image in <code>.cache/app-pixels/out</code> with the
          custom file option at offset <code>0x0</code>. Back up the board
          first. The image replaces the bootloader, partition table and app.
        </p>
      </section>
      <section id="related">
        <SectionHeading>Related apps</SectionHeading>
        <CardGrid
          compact
          items={related.map((p) => ({
            href: appPath(p),
            title: p.name,
            image: p.cover,
            description: p.summary,
          }))}
        />
        <a href="/flash/collections/app-pixels">All App Pixels apps</a>
      </section>
      <section id="credits">
        <SectionHeading>Credits and license</SectionHeading>
        <p>
          <a href={app.repo}>{app.creator}</a> · {app.version} ·{" "}
          <a href={app.repo + "/tree/" + app.commit}>
            Commit {app.commit?.slice(0, 12)}
          </a>
        </p>
        {app.creator === "ppratik96" && (
          <p>
            Community submission by ppratik96, listed in the App Pixels catalog.
            Game screenshots come from the same MIT repository.
          </p>
        )}
        <a href="/flash/firmware/app-pixels/LICENSE.txt">MIT license</a> ·{" "}
        <a href="/flash/firmware/app-pixels/NOTICE.txt">Third-party notices</a>
      </section>
    </>
  );
}
