import { Schema } from "@/components/Schema";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import Subscribe from "@/components/Subscribe";
import { products, software, productPath, repoPath } from "@/lib/bench";
import { pageInfo } from "@/lib";
import Builder from "./Builder";
export const metadata = pageInfo("/blueprint");
const dev = "espressif-esp32-s3-devkitc-1-n8r8",
  idf = "espressif--esp-idf",
  live = "openai--openai-live-esp32";
const routes: [string, string, string[], string, string, string][] = [
  [
    "Desk voice assistant with a screen",
    "waveshare-esp32-s3-touch-amoled-1-75",
    [live, idf],
    "Check the round display revision and speaker wiring.",
    "Run the matching display demo, then test microphone capture locally before enabling Live. API access may cost money.",
    "Play a short reply and verify captions and touch independently.",
  ],
  [
    "Portable Wi-Fi environmental monitor",
    dev,
    [idf, "espressif--arduino-esp32"],
    "Wire a voltage-compatible I2C sensor on two free pins. Start on USB power.",
    "Log one sample over serial before adding Wi-Fi and sleep cycles.",
    "Compare against a reference away from regulator heat. Measure sleep current and test network loss.",
  ],
  [
    "Tiny walking robot",
    "pollen-robotics-microduck",
    ["pollen-robotics--microduck", "pollen-robotics--microduck_rl"],
    "Support the body and map joint IDs with torque disabled.",
    "Rehearse one gait cycle in simulation. Confirm joint directions before enabling motion.",
    "Check travel limits one joint at a time with the feet unloaded. Keep a power cutoff within reach.",
  ],
  [
    "AI-assisted KiCad PCB workflow",
    dev,
    [
      "ssbullock--kicad-pilot",
      "fabplane--fabdesk",
      "tokitoai--tokito-mcp",
      idf,
    ],
    "Use this dev kit as a carrier-board example. Freeze the header pitch and pin map.",
    "Commit a baseline schematic. Ask for one placement change and review the netlist diff.",
    "Run ERC and DRC. Print the layout at actual size and seat the headers before ordering.",
  ],
  [
    "LoRa off-grid communicator",
    "lilygo-t-deck",
    ["meshtastic--firmware", "meshtastic--python"],
    "Confirm the radio variant and attach a matching antenna before transmitting.",
    "Select the T-Deck firmware target and your permitted radio region.",
    "Exchange a numbered message with a second node and verify receipt with Wi-Fi off.",
  ],
  [
    "Smart desk companion",
    "m5stack-stackchan",
    ["m5stack--stackchan", "m5stack--stackchan-bsp", live, idf],
    "Give the head room to rotate and verify power with motion disabled.",
    "Bring up the face first. Add one touch response before connecting voice or movement.",
    "Trigger a slow head turn and watch for resets under servo load.",
  ],
];
export default function Page() {
  const plans = routes.map(([goal, slug, refs, bench, code, test]) => {
    const p = products.find((b) => b.slug === slug)!;
    return {
      goal,
      bench,
      code,
      test,
      board: p.brand + " " + p.name,
      href: productPath(p),
      specs: [p.chip, p.flash, p.dimensions]
        .filter((x) => x && !x.startsWith("Unverified"))
        .join(" · "),
      warning: p.knownGotchas,
      refs: refs.map((id) => {
        const s = software.find((r) => r.slug === id)!;
        return { name: s.repo, href: repoPath(s), license: s.license };
      }),
    };
  });
  return (
    <article className="wrap blockpad illustrated workbench">
      <Schema path="/blueprint" />
      <Breadcrumb>Blueprint</Breadcrumb>
      <PageHero
        art="featured-projects"
        summary="Pick a build or describe your idea for board specs, firmware and bench tests."
      >
        Hardware blueprint
      </PageHero>
      <SectionNav label="Build resources">
        <a href="#plan">Blueprint</a>
        <a href="/build-finder">Build finder</a>
        <a href="/compare/ai-schematic-generators">AI schematic generators</a>
        <a href="/newsletter">Field Notes</a>
        <a href="/physical-ai">Physical AI</a>
      </SectionNav>
      <Builder plans={plans} />
      <Subscribe source="content" topic="tool" />
    </article>
  );
}
