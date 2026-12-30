import { ReadingLayout } from "@/components/ReadingKit";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { index, pageInfo } from "@/lib";
import { flashBoards } from "@/lib/flash-boards";
import Flash from "../../Flash";
import "../../flash.css";

const path = "/flash/collections/app-pixels";
export const metadata = pageInfo(path);
export default function AppPixels() {
  const board = flashBoards.find((b) => b.slug === "waveshare-amoled18")!;
  return (
    <div className="wrap flash-hub pixel-catalog">
      <Schema path={path} />
      <Breadcrumb parent={["/flash", "Firmware Hub"]}>App Pixels</Breadcrumb>
      <PageHero
        detail
        image="/flash/media/app-pixels-collection.webp"
        art="featured-software"
        caption={
          <a href={board.source}>Waveshare photo · Simulated app screens</a>
        }
        summary={index.get(path)!.summary}
        details={
          <SectionNav label="App Pixels resources">
            <a href="#installers">Browse apps</a>
            <a href="#setup">First install</a>
            <a href={"/flash/" + board.slug}>Board firmware</a>
          </SectionNav>
        }
      >
        App Pixels
      </PageHero>
      <ReadingLayout
        browse
        items={[
          ["installers", "Apps"],
          ["setup", "First install"],
          ["credits", "Credits"],
        ]}
      >
        <Flash boards={[board]} pixels />
        <section id="setup">
          <SectionHeading>Install one app at a time</SectionHeading>
          <p>
            Check for the 1.8-inch Waveshare Touch AMOLED with 16 MB flash and 8
            MB PSRAM. App Pixels detects V1 and V2 panels at startup. Back up
            the current firmware before changing apps.
          </p>
          <p>
            Open an app and check its requirements. For network settings, create
            a folder named <code>setup</code> at the root of a microSD card.
            Save <code>setup.txt</code> inside it with one{" "}
            <code>KEY=value</code> per line. Copy the example on the app page
            and replace the placeholders. Keep the card private, especially when
            it contains API keys.
          </p>
          <p>
            Connect a USB data cable. In desktop Chrome or Edge, choose Flash in
            browser, select the serial port and confirm the chip and capacity.
            Wait for verification before unplugging. Insert the prepared card
            and restart.
          </p>
          <a href="/how-to-flash/waveshare-amoled18">
            Board guide and troubleshooting
          </a>
        </section>
        <section id="credits">
          <SectionHeading>About the collection</SectionHeading>
          <p>
            <a href="https://github.com/app-pixels">App Pixels</a> publishes 23
            of these apps.{" "}
            <a href="https://github.com/ppratik96/orbital-arcade">ppratik96</a>{" "}
            contributed Orbital Arcade to the{" "}
            <a href="https://www.app-pixels.com/">App Pixels catalog</a>.
            ShipAtoms rendered the displays with the apps’ own drawing code and
            sample inputs, then fitted them to the official Waveshare photo.
            Open any app to inspect its full screen.
          </p>
          <p>
            The{" "}
            <a href="https://www.app-pixels.com/apps/app-pack-2026-06">
              June 2026 App Pack
            </a>{" "}
            is available only from App Pixels. It has no public source or
            declared license.
          </p>
          <a href="/flash/firmware/app-pixels/LICENSE.txt">MIT license</a> ·{" "}
          <a href="/flash/firmware/app-pixels/NOTICE.txt">
            Third-party notices
          </a>
        </section>
      </ReadingLayout>
    </div>
  );
}
