import { SectionNav } from "./PageKit";
import { flashBoards } from "@/lib/flash-boards";
import { ActionLink, HardwareThumb } from "./ShellKit";
import { Panel } from "./LibraryKit";
export function FlashBanner({ vendor }: { vendor: string }) {
  const boards = flashBoards.filter((b) => b.vendor === vendor);
  if (!boards.length) return null;
  return (
    <Panel title="Firmware Hub" art="featured-software">
      <p>
        Match your {boards[0].brand} board to a release and check the USB setup
        in the <a href="/flash">ESP32 Web Flasher</a>.
      </p>
      <ActionLink primary href={"/flash?vendor=" + vendor}>
        Flash in browser
      </ActionLink>
      <div className="pf-firmware">
        <SectionNav label={boards[0].brand + " firmware by board"}>
          {vendor === "waveshare" && (
            <a href="/flash/collections/app-pixels">
              <HardwareThumb src="/flash/amoled18.webp" />App Pixels
            </a>
          )}
          {boards.map((b) => (
            <a href={"/flash/" + b.slug} key={b.slug}>
              <HardwareThumb src={b.image} />
              {b.name}
            </a>
          ))}
        </SectionNav>
      </div>
    </Panel>
  );
}
