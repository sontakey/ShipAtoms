import { PcbArtShowcase } from "@/components/PcbArtShowcase";
import { Workbench } from "@/components/Workbench";
import { DemoStrip } from "@/components/DemoStrip";
import { FeaturedBuild } from "@/components/FeaturedBuild";
import { SectionNav, ShelfHeading } from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import { exhibits } from "@/lib/showcases";
import { LearningCTA } from "@/components/LibraryKit";
import { DailyTeaser } from "@/components/DailyTeaser";
import { Scene } from "@/components/Scene";
import Subscribe from "@/components/Subscribe";
import { Spotlight } from "@/components/Spotlight";
import { HomeLibrary } from "@/components/Rotation";
import { ranked, sorts } from "@/lib/ranking";
import { PlatformShelf } from "@/components/PlatformShelf";
import { Features } from "@/components/Features";
import { Arrow } from "@/components/Arrow";
import Hero from "@/components/Hero";
import { Schema } from "@/components/Schema";
import { all, group, sitesList } from "@/lib/catalog";
import { Cards } from "@/components/Cards";
import { pageInfo } from "@/lib";
import Pipeline from "@/components/Pipeline";
import { pipeline } from "@/lib/resources";
export const metadata = pageInfo("/");
export default function Home() {
  return (
    <>
      <Schema path="/" />
      <Hero />
      <div className="wrap">
        <SectionNav label="Quick start" wrap>
          <a href="/flash">Browser Flasher</a>
          <a href="/new">Newly Added</a>
          <a href="/tools">Engineering Tools</a>
          <a href="/tools/esp32-pinout">ESP32 pinout</a>
          <a href="/tools/mm-to-mil-converter">mm to mil</a>
          <a href="/tools/pcb-trace-width-calculator">Trace width</a>
          <a href="/tools/battery-life-calculator">Battery life</a>
          <a href="/tools/led-resistor-calculator">LED resistor</a>
        </SectionNav>
        <Workbench />
        <FeaturedBuild />
        <PcbArtShowcase />
        <DemoStrip home />
        <LearningCTA href="/physical-ai" title="Build your first physical AI device" art="featured-robots">
          Describe a robot in chat, design its circuit board and printed body, then teach it to move.
        </LearningCTA>
        <section className="shelf" id="projects">
          <a href="/blueprint"><strong>Turn your idea into a hardware blueprint</strong> <Arrow /></a> ·{" "}<a href="/catalog">Explore the unified catalog</a> ·{" "}
          <a href="/microduck">Play with Microduck in 3D</a> ·{" "}
          <a href="/lessons">Interactive hardware lessons</a>
          <ShelfHeading
            art="featured-projects"
            href="/directory"
            action="View directory"
          >
            Project library <small>{all.length}</small>
          </ShelfHeading>
          <Spotlight items={all} />
          <HomeLibrary
            previews={sorts.map((s) => ranked(all, s).slice(0, 3))}
          />
          <SectionNav label="Project library">
            <a href="/new">Newly added</a>
            <a href="/products">Products</a>
            <a href="/software">Software</a>
            <a href="/platforms">Hardware platforms</a>
            <a href="/esp32-projects">
              ESP32 projects · {group("ESP32").length}
            </a>
            <a href="/additive-manufacturing">
              Additive manufacturing · {group("Additive").length}
            </a>
            <a href="/fab-mcps">MCPs · {group("MCP").length}</a>
          </SectionNav>
        </section>
        <section className="shelf">
          <h2>Hardware hacker tools</h2>
          <SectionNav label="Hardware tools">
            <a href="/trends">AI hardware trends</a>
            <a href="/mcp">ShipAtoms MCP</a>
            <a href="/pinouts">Pinouts & wiring</a>
            <a href="/flash">ESP32 Web Flasher</a>
          </SectionNav>
        </section>
        <DailyTeaser />
        <PlatformShelf />
        <section className="shelf">
          <a href="/showcase" className="sa-callout">
            <div>
              <small className="mono">HARDWARE STUDIO / 01 · {exhibits.length} DEVICES</small>
              <h2>
                Meet StackChan <Arrow />
              </h2>
              <p>
                Inspect the servo bracket, plan a build and explore {exhibits.length - 1} more
                devices.
              </p>
            </div>
            <img
              width="240"
              height="268"
              style={{ maxWidth: "34%" }}
              src="/products/m5stack-stackchan.webp"
              loading="lazy"
              alt="StackChan"
            />
          </a>
        </section>
        <Pipeline steps={pipeline} />
        <Subscribe source="content" />
        <section id="pillars" className="shelf">
          <ShelfHeading href="/directory" action="Directory">
            From a circuit
            <br />
            to a finished part
          </ShelfHeading>
          <p>Start with the part of the build you’re working on.</p>
          <Features />
        </section>
        <section id="tools" className="shelf">
          <ShelfHeading href="/tools" action="All tools">
            Hardware tools
          </ShelfHeading>
          <Features tools />
        </section>
        <section className="shelf" id="workspaces">
          <ShelfHeading href="/vibe-manufacturing" action="Explore all">
            Design workspaces
          </ShelfHeading>
          <div className="studio-split">
            <div>
              <h3>Start with a design file.</h3>
              <p>
                Compare circuit languages and see how each workspace handles a
                board change. Try a <a href="/guides/vibe-hardware">vibe hardware</a> project with one LED.
              </p>
              <div className="flex gap-3 flex-wrap">
                <ActionLink primary href="/guides/code-first-eda">
                  Read the guide
                </ActionLink>
                <ActionLink href="/compare">
                  Compare tools
                </ActionLink>
              </div>
            </div>
            <Scene art="featured-projects" variant="frame" />
          </div>
          <Cards items={[sitesList[0], sitesList[1], sitesList[5]]} />
        </section>
      </div>
    </>
  );
}
