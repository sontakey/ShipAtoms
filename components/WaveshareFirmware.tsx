import { restoreSteps } from "@/lib/platform-guides";
import { flashBoards } from "@/lib/flash-boards";
import { FlashBanner } from "./FlashBanner";
import { SectionHeading } from "./LibraryKit";
import { Table } from "./Table";

const examples = [
  ["waveshare-round-128", "LCD test, LVGL and MicroPython flashing"],
  ["waveshare-lcd-7", "Color bars, LVGL and ESP-IDF demos"],
  ["waveshare-amoled-175", "Clock and LVGL widgets, flash and erase guide"],
];

export function WaveshareFirmware() {
  return (
    <>
      <FlashBanner vendor="waveshare" />
      <SectionHeading id="firmware">
        Waveshare firmware by exact model
      </SectionHeading>
      <p>
        Match every part of the label, including Touch and the screen size. The
        wiki column lists official examples. The browser links open separate
        firmware choices for that target.
      </p>
      <Table
        id="models"
        stackOnMobile
        headers={["Board", "Chip", "Official wiki", "Install"]}
        rows={[
          ...examples.map(([slug, demo]) => {
            const board = flashBoards.find((b) => b.slug === slug)!;
            return [
              "/products/" + board.product + "|" + board.name,
              board.chip,
              "https://www.waveshare.com/wiki/" + board.name + "|" + demo,
              "/flash/" + slug + "|Browser flasher",
            ];
          }),
          [
            "/products/waveshare-rp2040-zero|RP2040-Zero",
            "RP2040",
            "https://www.waveshare.com/wiki/RP2040-Zero|MicroPython and C blink firmware",
            "Follow the Pico instructions in the wiki",
          ],
        ]}
        renderCell={(value) => {
          const [href, label] = value.split("|");
          return label ? <a href={href}>{label}</a> : value;
        }}
      />
      <SectionHeading id="restore">
        Flash a display and keep a way back
      </SectionHeading>
      <p>
        Use <a href="https://hub.waveshare.com/">Waveshare WaveHub</a> to check
        the publisher and board before downloading.
      </p>
      <ol className="pf-grid">
        {restoreSteps.map((step, i) => (
          <li key={step} className="pf-box">
            <small>0{i + 1}</small>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <p>
        <strong>No USB port?</strong> Check the data cable and close any serial
        monitor. <strong>Blank panel?</strong> Recheck LCD versus AMOLED and the
        exact revision. Try the matching vendor demo before debugging your
        application. If touch is mirrored, compare display rotation and touch
        coordinates at all four corners.
      </p>
    </>
  );
}
