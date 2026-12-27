import { Scene } from "@/components/Scene";
import { products as devices } from "@/lib/bench";
import { base } from "@/lib";
import { projects, projectCard } from "@/lib/catalog";
import { platforms, type Platform } from "@/lib/platforms";
import { platformsFor } from "@/lib/membership";
import { guides } from "@/lib/platform-guides";
import specs from "@/data/board-guides.json";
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
  return <a href={"/platforms/" + p.slug + "#" + boardId(name)}>{name}</a>;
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
            <Scene variant="frame" art="platforms">
              <img
                loading={i < 3 ? "eager" : "lazy"}
                width="600"
                height="320"
                src={"/platforms/" + p.slug + ".svg"}
                alt=""
              />
            </Scene>
            <small>
              {p.boards.length} boards / {catalog(p).length} projects
            </small>
            <h2>{p.name} →</h2>
            <p>{guides[p.slug].focus}</p>
          </a>
        ))}
      </div>
      <section id="compare">
        <h2>Which board fits your build?</h2>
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
      <h2>Before you order</h2>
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
        <h2>Choosing a {item.name} board</h2>
        <p>{guide.choice}</p>
        <div className="pills">
          {item.boards.map(([name]) => (
            <a key={name} href={"#" + boardId(name)}>
              {name}
            </a>
          ))}
        </div>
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
                <dl>
                  {[
                    ["Processor", spec.processor],
                    ["Memory", spec.memory],
                    ["Connectivity", spec.connectivity],
                    ["Interfaces", spec.interfaces],
                    ["Power / I/O", spec.power],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <a href={url}>
                  Official {name} {url.endsWith(".pdf") ? "PDF" : "reference"} →
                </a>
              </article>
            );
          })}
        </div>
      </section>
      <section id="start">
        <h2>Getting started</h2>
        <ol className="pf-grid">
          {guide.steps.map((step, i) => (
            <li key={step} className="pf-box">
              <small>0{i + 1}</small>
              <p>{step}</p>
            </li>
          ))}
        </ol>
        <h2>Software and tools</h2>
        <p>{guide.ecosystem}</p>
      </section>
    </>
  );
}

export function Platforms({ slug }: { slug?: string }) {
  const item = platforms.find((x) => x.slug === slug);
  const guide = item && guides[item.slug];
  const path = item ? "/platforms/" + item.slug : "/platforms";
  const works = item ? catalog(item) : [];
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
            name: item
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
          <div className="eyebrow">
            <a href="/">ShipAtoms</a> /{" "}
            {item ? <a href="/platforms">Platforms</a> : "Platforms"}
          </div>
          <div className="pills">
            <a
              href={
                item
                  ? "/products?q=" + encodeURIComponent(item.name)
                  : "/products"
              }
            >
              Compare products
            </a>
            <a href="/software">Software and firmware</a>
          </div>
          <h1>
            <Scene eager variant="banner" art="platforms">
              {item?.name || "Hardware platforms"}
            </Scene>
          </h1>
          <p>
            {item?.summary ||
              "Compare " +
                platforms.reduce((n, p) => n + p.boards.length, 0) +
                " boards and modules across " +
                platforms.length +
                " platforms. Start with a task, compare the hardware and find a project you can test on the bench."}
          </p>
          <div className="pills">
            <a href={"/build-planner" + (item ? "?platform=" + item.slug : "")}>
              Plan a build →
            </a>
            {item ? (
              <>
                <a href="#boards">Boards</a>
                <a href="#start">Setup</a>
                <a href="#docs">Docs and GitHub</a>
                <a href="#faq">FAQ</a>
                <a href="#projects">Projects</a>
              </>
            ) : (
              <>
                <a href="#compare">Compare by task</a>
                <a href="/directory">All projects</a>
              </>
            )}
          </div>
        </div>
        {item && (
          <img
            src={"/platforms/" + slug + ".svg"}
            width="600"
            height="320"
            alt=""
          />
        )}
      </div>
      {item && guide ? (
        <>
          <BoardGuide item={item} />
          <div className="pf-grid" id="docs">
            <section className="pf-resources">
              <h2>Official documentation</h2>
              {guide.docs.map(([name, url]) => (
                <a key={url} href={url}>
                  {name} →
                </a>
              ))}
            </section>
            <section className="pf-resources">
              <h2>Official GitHub</h2>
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
            <h2>{item.name} FAQ</h2>
            {guide.questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
          <h2>Related platforms</h2>
          <div className="pf-grid">
            {guide.related.map(([id, why]) => (
              <a key={id} href={"/platforms/" + id}>
                <h3>{platforms.find((p) => p.slug === id)!.name} →</h3>
                <p>{why}</p>
              </a>
            ))}
          </div>
          <h2 id="projects">
            {item.name} projects <small>{works.length}</small>
          </h2>
          <p>
            These projects use {item.name} hardware or software. Check the
            specific model, repository revision and license before adapting an
            example. Each project lists its own requirements.
          </p>
          <div className="pills">
            <a
              href={
                "/directory?platform=" +
                encodeURIComponent(item.name) +
                "#search"
              }
            >
              Filter {item.name} projects in the directory
            </a>
          </div>
          <Cards items={works.map(projectCard)} />
        </>
      ) : (
        <Compare />
      )}
      <div className="pills">
        <a href="/esp32-projects">ESP32 projects</a>
        <a href="/esp32-build-planner">ESP32 build planner</a>
      </div>
    </div>
  );
}
