import { MerchantLink } from "@/components/MerchantLink";
import { FabPlanePlatformNote } from "@/components/FabPlaneGuide";
import { FeaturedSlot } from "@/components/FeaturedSlot";
import { ReadingLayout } from "./ReadingKit";
import photos from "@/data/platform-photos.json";
import { ActionLink } from "./ShellKit";
import { FlashBanner } from "./FlashBanner";
import { DemoStrip } from "@/components/DemoStrip";
import { HardwareThumb } from "@/components/ShellKit";
import { Purchase } from "@/components/Purchase";
import {
  Specs,
  Questions,
  SectionHeading,
  CardGrid,
} from "@/components/LibraryKit";
import { PlatformArt } from "./PlatformArt";
import { PageHero, Breadcrumb, SectionNav } from "@/components/PageKit";
import { products as devices } from "@/lib/bench";
import { EditorialDates } from "./EditorialDates";
import { WaveshareFirmware } from "./WaveshareFirmware";
import { base, index } from "@/lib";
import { projects, projectCard } from "@/lib/catalog";
import { platforms, type Platform } from "@/lib/platforms";
import { guides as discoveries } from "@/lib/discoveries";
import { platformsFor } from "@/lib/membership";
import { guides } from "@/lib/platform-guides";
import specs from "@/data/board-guides.json";
import { Arrow } from "./Arrow";
import { BoardPhoto } from "./BoardPhoto";
import { Cards } from "./Cards";
import { Schema } from "./Schema";
import "./platforms.css";

const comparisons = [
  [
    "Log a wired sensor",
    "Pico",
    "For a smaller carrier, compare the XIAO RP2040. Count the pins you can reach after mounting it.",
    "XIAO RP2040",
  ],
  [
    "Send a reading over Wi-Fi",
    "Pico W",
    "The Pico W exposes 26 GPIO. The XIAO trades pin count for a smaller footprint and adds PSRAM.",
    "XIAO ESP32S3",
  ],
  [
    "Build a touch dashboard",
    "ESP32-S3-Touch-LCD-4.3",
    "Choose the larger panel for CAN and RS485. Core2 packs a smaller screen into a case.",
    "Core2",
  ],
  [
    "Show a changing label",
    "Pico-ePaper-2.13",
    "Pair e-paper with a Pico for occasional refreshes. For a live counter, use the integrated LCD.",
    "T-Display-S3",
  ],
  [
    "Capture images",
    "Raspberry Pi 5",
    "A Pi 5 runs Linux camera software and needs a camera. XIAO Sense includes a camera on its expansion board.",
    "XIAO ESP32S3 Sense",
  ],
  [
    "Connect several serial devices",
    "Mega 2560 Rev3",
    "The Mega has four hardware UARTs. For a single device and a wireless uplink, compare the R4 WiFi.",
    "UNO R4 WiFi",
  ],
  [
    "Make a handheld terminal",
    "Cardputer",
    "Compare the Cardputer keyboard and battery base with the T-Deck trackball and optional LoRa radio.",
    "T-Deck",
  ],
  [
    "Teach light and input basics",
    "Circuit Playground Express",
    "Start with built-in pixels and touch pads. Choose a Feather if the lesson calls for a separate I2C sensor.",
    "Feather RP2040",
  ],
];

function boardId(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
function boardLink(name: string) {
  const p = platforms.find((x) => x.boards.some(([n]) => n === name))!;
  const board = devices.find(
    (d) => d.platformSlug === p.slug && d.name === name,
  )!;
  return (
    <a href={"/platforms/" + p.slug + "#" + boardId(name)}>
      <HardwareThumb src={board.image.path} wide />
      {name}
    </a>
  );
}
function catalog(item: Platform) {
  return projects.filter((p) => platformsFor(p).includes(item));
}

function Compare() {
  return (
    <>
      <div className="pf-grid">
        {platforms.map((p, i) => (
          <a key={p.slug} href={"/platforms/" + p.slug}>
            <PlatformArt platform={p} eager={i < 3} />
            <small>
              {p.boards.length} boards / {catalog(p).length} projects
            </small>
            <h2>{p.name} →</h2>
            <p>{guides[p.slug].focus}</p>
          </a>
        ))}
      </div>
      <section id="compare">
        <SectionHeading>Which board fits your build?</SectionHeading>
        <p>
          Start with the part that has to work on day one. Follow either board
          name to its specs and the manufacturer’s documentation.
        </p>
        <div className="pf-choices">
          {comparisons.map(([task, first, why, second]) => (
            <div key={task}>
              <h3>{task}</h3>
              <div>
                {boardLink(first)}
                <br />
                {boardLink(second)}
              </div>
              <p>{why}</p>
            </div>
          ))}
        </div>
      </section>
      <SectionHeading>Before you order</SectionHeading>
      <div className="pf-grid">
        <div className="pf-box">
          <h3>Trace the signal</h3>
          <p>
            Write down each sensor, display and port. Two SPI devices can share
            a clock and data line, but each may need its own chip-select pin.
            Check which pins a built-in screen already uses.
          </p>
        </div>
        <div className="pf-box">
          <h3>Size the buffer</h3>
          <p>
            An 800 × 480 frame at two bytes per pixel takes 768,000 bytes before
            code or a second buffer. Check available RAM, driver support for
            external memory and whether the display can update in strips.
          </p>
        </div>
        <div className="pf-box">
          <h3>Separate power from logic</h3>
          <p>
            A board powered from 5 V USB can have 3.3 V inputs. Check the supply
            and signal levels at both ends of each cable. Include the backlight
            and radio when estimating peak current.
          </p>
        </div>
      </div>
    </>
  );
}

function BoardGuide({ item }: { item: Platform }) {
  const guide = guides[item.slug];
  return (
    <>
      <section id="boards">
        <SectionHeading>Choosing a {item.name} board</SectionHeading>
        <p>{guide.choice}</p>
        <SectionNav label="Related resources">
          {item.boards.map(([name]) => (
            <a key={name} href={"#" + boardId(name)}>
              {name}
            </a>
          ))}
        </SectionNav>
        <div className="pf-grid">
          {item.boards.map(([name, , url]) => {
            const device = devices.find(
              (p) => p.platformSlug === item.slug && p.name === name,
            );
            const spec = specs[name as keyof typeof specs];
            return (
              <article
                className="pf-box pf-device"
                id={boardId(name)}
                key={name}
              >
                <h3>
                  {device ? (
                    <a href={"/products/" + device.slug}>{name}</a>
                  ) : (
                    name
                  )}
                </h3>
                <BoardPhoto name={name} />
                <p>{spec.use}</p>
                <details className="supplement">
                  <summary>Specifications</summary>
                  <Specs
                    rows={[
                      ["Processor", spec.processor],
                      ["Memory", spec.memory],
                      ["Connectivity", spec.connectivity],
                      ["Interfaces", spec.interfaces],
                      ["Power / I/O", spec.power],
                    ]}
                  />
                </details>
                <MerchantLink name={name} placement="card" href={url}>
                  <span>
                    Official {name} {url.endsWith(".pdf") ? "PDF" : "reference"}
                  </span>
                  <Arrow />
                </MerchantLink>
              </article>
            );
          })}
        </div>
      </section>
      <section id="start">
        <SectionHeading>Getting started</SectionHeading>
        <ol className="pf-grid">
          {guide.steps.map((step, i) => (
            <li key={step} className="pf-box">
              <small>0{i + 1}</small>
              <p>{step}</p>
            </li>
          ))}
        </ol>
        <SectionHeading>Software and tools</SectionHeading>
        <p>{guide.ecosystem}</p>
        <FabPlanePlatformNote slug={item.slug} />
      </section>
    </>
  );
}

export function Platforms({ slug }: { slug?: string }) {
  const item = platforms.find((x) => x.slug === slug);
  const guide = item && guides[item.slug];
  const path = item ? "/platforms/" + item.slug : "/platforms";
  const photo = item && photos[item.slug as keyof typeof photos];
  const works = item ? catalog(item) : [];
  const discovered = item ? discoveries.filter(d => d.platforms?.includes(item.slug)) : [];
  const official = works.filter(
    (p) => p.repo.split("/")[0].toLowerCase() === guide?.org.toLowerCase(),
  );
  const links = item
    ? works.map((p) => "/projects/" + p.slug)
    : platforms.map((p) => "/platforms/" + p.slug);
  return (
    <div className="wrap platforms">
      <Schema
        path={path}
        objects={[
          {
            "@type": "CollectionPage",
            url: base + path,
            name: slug === "waveshare" ? index.get(path)!.name : item
              ? item.name + " boards and projects"
              : "Hardware platforms",
            about: item?.boards.map(([name, , url]) => ({
              "@type": "Thing",
              name,
              url,
              description: specs[name as keyof typeof specs].use,
            })),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: links.map((href, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: base + href,
              })),
            },
          },
          ...(guide
            ? [
                {
                  "@type": "FAQPage",
                  mainEntity: guide.questions.map(([name, text]) => ({
                    "@type": "Question",
                    name,
                    acceptedAnswer: { "@type": "Answer", text },
                  })),
                },
              ]
            : []),
        ]}
      />
      <div className="pf-intro">
        <div>
          <Breadcrumb parent={item ? ["/platforms", "Platforms"] : undefined}>
            {item?.name || "Platforms"}
          </Breadcrumb>
          <PageHero
            detail={!!item}
            image={photo?.path}
            caption={
              photo && (
                <a href={photo.source}>
                  Official hardware reference · {photo.alt}
                </a>
              )
            }
            details={
              item && (
                <div className="lead-actions">
                  <ActionLink primary href="#boards">
                    Choose a board
                  </ActionLink>
                  <ActionLink href="#projects">
                    {works.length} projects
                  </ActionLink>
                  <ActionLink href="#docs">Docs</ActionLink>
                </div>
              )
            }
            art="platforms"
            summary={
              item?.summary ||
              "Compare " +
                platforms.reduce((n, p) => n + p.boards.length, 0) +
                " boards and modules across " +
                platforms.length +
                " platforms. Start with a task, compare the hardware and find a project you can test on the bench."
            }
          >
            {slug === "waveshare" ? index.get(path)!.name : item?.name || "Hardware platforms"}
          </PageHero>
          {slug === "waveshare" && <EditorialDates path={path} />}
          {!item && (
            <SectionNav label="Platform resources">
              <a href="/products">Compare products</a>
              <a href="/software">Software and firmware</a>
              <a href="/build-planner">Plan a build →</a>
              <a href="#compare">Compare by task</a>
              <a href="/catalog">Browse hardware and code by chip</a>
              <a href="/directory">All projects</a>
            </SectionNav>
          )}
        </div>
      </div>
      {item && guide ? (
        <ReadingLayout
          items={[
            ...(slug === "waveshare" ? [["firmware", "Firmware by model"], ["restore", "Flash and restore"]] : []),
            ["boards", "Choose a board"],
            ["start", "Getting started"],
            ["docs", "Documentation"],
            ["faq", "Questions"],
            ["related-platforms", "Related platforms"],
            ["projects", "Projects"],
          ]}
        >
          {slug === "waveshare" && <WaveshareFirmware />}
          <BoardGuide item={item} />
          <SectionNav label="Platform resources">
            {item.slug === "m5stack" && <a href="/software/electronic-parts-3d">Electronic Parts 3D</a>}
            <a href={"/products?q=" + encodeURIComponent(item.name)}>
              Compare products
            </a>
            <a href="/software">Software and firmware</a>
            {item.slug === "raspberry-pi" && (
              <a href="/collections/ai-underwater-robots">Underwater robots</a>
            )}
            {item.slug === "raspberry-pi" && (
              <a href="/collections/ai-precision-agriculture">Crop monitoring</a>
            )}
            {item.slug === "raspberry-pi" && (
              <a href="/collections/ai-audio-dsp">Audio &amp; DSP</a>
            )}
            <a href={"/build-planner?platform=" + item.slug}>Plan a build</a>
          </SectionNav>
          {slug !== "waveshare" && <FlashBanner vendor={item.slug} />}
          <DemoStrip platform={item.slug} />
          <div className="pf-grid" id="docs">
            <section className="pf-resources">
              <SectionHeading>Official documentation</SectionHeading>
              {guide.docs.map(([name, url]) => (
                <a key={url} href={url}>
                  {name} →
                </a>
              ))}
            </section>
            <section className="pf-resources">
              <SectionHeading>Official GitHub</SectionHeading>
              <a href={"https://github.com/" + guide.org}>
                {item.name} organization →
              </a>
              {official.slice(0, 5).map((p) => (
                <a key={p.slug} href={p.url}>
                  {p.name} →
                </a>
              ))}
            </section>
          </div>
          <section id="faq" className="pf-questions">
            <SectionHeading>{item.name} FAQ</SectionHeading>
            <Questions items={guide.questions} />
          </section>
          <SectionHeading id="related-platforms">
            Related platforms
          </SectionHeading>
          <CardGrid
            items={guide.related.map(([id, why]) => ({
              href: "/platforms/" + id,
              title: platforms.find((p) => p.slug === id)!.name,
              description: why,
            }))}
          />
          <SectionHeading id="projects" meta={works.length}>
            {item.name} projects
          </SectionHeading>
          <p>
            These projects use {item.name} hardware or software. Check the
            specific model, repository revision and license before adapting an
            example. Each project lists its own requirements.
          </p>
          <SectionNav label="Related resources">
            <a
              href={
                "/directory?platform=" +
                encodeURIComponent(item.name) +
                "#search"
              }
            >
              Filter {item.name} projects in the directory
            </a>
          </SectionNav>
          <Cards items={works.slice(0, 6).map(projectCard)} />
          {works.length > 6 && (
            <details className="supplement">
              <summary>
                All other {item.name} projects ({works.length - 6})
              </summary>
              <Cards items={works.slice(6).map(projectCard)} />
            </details>
          )}
          {discovered.length > 0 && (
            <section>
              <SectionHeading>Hardware discoveries</SectionHeading>
              <CardGrid items={discovered.map(d => ({
                href: d.href,
                title: d.name!,
                description: d.summary!,
              }))} />
            </section>
          )}
          <FeaturedSlot path={path} />
          <Purchase
            boards={devices.filter((p) => p.platformSlug === item.slug)}
          />
        </ReadingLayout>
      ) : (
        <Compare />
      )}
      <SectionNav label="Related resources">
        <a href="/compare#board-pairs">Board comparisons</a>
        <a href="/chips">Projects by chip</a>
        <a href="/esp32-projects">ESP32 projects</a>
        <a href="/esp32-build-planner">ESP32 build planner</a>
      </SectionNav>
    </div>
  );
}
