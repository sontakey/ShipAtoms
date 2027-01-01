import { lessons } from "@/lib/chip-lessons";
import { EditorialDates } from "@/components/EditorialDates";
import { MerchantLink } from "@/components/MerchantLink";
import { CardPreview, ReadingLayout } from "./ReadingKit";
import { thumbnailProps } from "@/lib/thumbnails";
import { index } from "@/lib";
import {
  boards,
  chips,
  guides,
  pairs,
  qualifies,
  steps,
  type Board,
} from "@/lib/programmatic";
import { projectCard } from "@/lib/catalog";
import { Intro } from "./Content";
import { Table } from "./Table";
import {
  CardGrid,
  Questions,
  SectionHeading as Heading,
  Panel,
} from "./LibraryKit";
import { ActionLink } from "./ShellKit";
import { SectionNav } from "./PageKit";
import { Schema } from "./Schema";
import { programData } from "@/lib/program-schema";
import { ChipLesson } from "./ChipLesson";
import Finder from "./Finder";

function destinations(items: { href: string }[]) {
  return items.map(({ href }) => {
    const p = index.get(href)!;
    return {
      href,
      title: p.name,
      description: p.summary,
      image: guides.find((g) => g.href === href)?.image,
    };
  });
}
export function ComparisonLinks() {
  return (
    <section id="board-pairs">
      <Heading>Compare boards by use case</Heading>
      <CardGrid compact items={destinations(pairs)} />
    </section>
  );
}
export function GuideLinks() {
  return (
    <section id="board-guides">
      <Heading>Choose your board</Heading>
      <CardGrid compact items={destinations(guides)} />
    </section>
  );
}
function BoardLinks({ list }: { list: Board[] }) {
  return (
    <CardPreview
      count={6}
      label="More firmware and guides"
      items={list.flatMap((b) => [
        {
          href: "/flash/" + b.slug,
          title: b.name + " firmware",
          description: b.note,
          image: b.image,
        },
        ...(qualifies(b) ? destinations([b]) : []),
      ])}
    />
  );
}
function matrix(headers: string[], rows: string[][], id: string) {
  return (
    <Table
      stackOnMobile
      {...{ headers, rows, id }}
      renderCell={(v) => {
        const [href, label] = v.split("|");
        return label && /^(https:\/\/|\/)/.test(href) ? (
          <MerchantLink href={href} name={label} placement="comparison_table">{label}</MerchantLink>
        ) : (
          v
        );
      }}
    />
  );
}
function Firmware({ b }: { b: Board }) {
  return (
    <section>
      <Heading meta={b.apps.length}>{b.name} firmware</Heading>
      {matrix(
        ["Project", "License", "Install method", "Source"],
        b.apps.map((p) => [
          "/flash/apps/" + p.slug + "?board=" + b.slug + "|" + p.name,
          p.license,
          (p.collection ? "/flash/apps/" + p.slug + "#install" : p.install) + "|" + p.method,
          p.repo + "|GitHub",
        ]),
        b.slug,
      )}
    </section>
  );
}
function breakdown(values: string[]) {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([v, n]) => [v, String(n)]);
}
function Projects({ rows, path }: { path: string; rows: (typeof chips)[number]["rows"] }) {
  const lesson = lessons[path];
  const top = rows
    .filter((p, i) => rows.findIndex((x) => x.category === p.category) === i)
    .slice(0, 6);
  return (
    <>
      {lesson ? <>
        <Heading id="first-projects">Which project should I start with?</Heading>
        {matrix(["Goal", "Project", "Hardware", "Instructions"], lesson.goals.map(([goal, slug, hardware]) => {
          const project = rows.find(p => p.slug === slug)!;
          return [goal, "/projects/" + slug + "|" + project.name, hardware, project.url + "|" + project.repo];
        }), "shortlist")}
      </> : <>
      <Heading id="first-projects">Start with one project per category</Heading>
      <p>
        We picked the most starred project in each category and show up to six
        here. Check the target and pin map in each README before wiring.
      </p>
      {matrix(
        ["Project", "What it does", "Source"],
        top.map((p) => [
          "/projects/" + p.slug + "|" + p.name,
          p.summary,
          p.url + "|" + p.repo,
        ]),
        "shortlist",
      )}
      </>}
      <Heading id="browse">Browse all projects</Heading>
      <Finder items={rows.map(projectCard)} priorityRow={false} />
      <details className="supplement">
        <summary>All upstream repositories</summary>
        <ul>
          {rows.map((p) => (
            <li key={p.slug}>
              <a href={"/projects/" + p.slug}>{p.name}</a> ·{" "}
              <a href={p.url}>{p.repo}</a>
            </li>
          ))}
        </ul>
      </details>
      <details id="breakdown" className="supplement">
        <summary>Catalog breakdown by category and license</summary>
        {matrix(
          ["Category", "Projects"],
          breakdown(rows.map((p) => p.category)),
          "categories",
        )}
        {matrix(
          ["License", "Projects"],
          breakdown(rows.map((p) => p.license || "Unspecified")),
          "licenses",
        )}
      </details>
    </>
  );
}
function Pack() {
  const reading = [
    "HeyWillow/willow",
    "wled/WLED",
    "MaxGramser/homeassistant_espscreen",
    "crosspoint-reader/crosspoint-reader",
    "swiftlang/swift-matter-examples",
  ];
  const starters = chips.flatMap((c) =>
    c.rows
      .filter((p) => reading.includes(p.repo))
      .map((p) => [c.chip, p.url + "|" + p.repo, p.summary]),
  );
  return (
    <>
      <Heading>Board selection matrix</Heading>
      {matrix(
        ["Use case", "Compare targets", "Check before building"],
        pairs
          .slice(0, 6)
          .map(({ a, b, use, href }) => [
            use,
            href + "|" + a.name + " and " + b.name,
            a.spec.knownGotchas,
          ]),
        "choose",
      )}
      <Heading>ESP32 flashing cheat sheet</Heading>
      <p>
        This example uses the ESP32-S3 DevKitC. For other targets, start with
        the <a href="/how-to-flash">board-specific instructions</a>.
      </p>
      <ol>
        {steps(guides.find((b) => b.slug === "generic-esp32-s3")!).map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <Heading>Starter reading list</Heading>
      <p>
        Start with the README, then find the board configuration, partition map
        and license. Match the release tag before copying a build command.
      </p>
      {matrix(["Chip", "Repository", "Read for"], starters, "reading")}
    </>
  );
}
export function ProgramPage({ path }: { path: string }) {
  const { b, c, pair, faq, objects } = programData(path);
  const lesson = lessons[path];
  const example = c?.matches.find((x) => x.spec);
  const sections = [
    ...(path === "/how-to-flash"
      ? [
          ["board-guides", "Board guides"],
          ["stm32", "STM32"],
        ]
      : []),
    ...(b
      ? [
          ["board", "Hardware"],
          ["steps", "Flash steps"],
          [b.slug, "Firmware"],
        ]
      : []),
    ...(pair
      ? [
          ["choice", "Which board?"],
          ["hardware", "Specifications"],
          [pair.a.slug, pair.a.name],
          [pair.b.slug, pair.b.name],
        ]
      : []),
    ...(faq.length && !lesson ? [["questions", "Questions"]] : []),
    ...(c
      ? [
          ["on-the-bench", "Overview"],
          ["first-projects", "First projects"],
          ["browse", "All projects"],
          ["breakdown", "Breakdown"],
          ["firmware", "Firmware targets"],
          ...(lesson ? [["build", "First build"], ["radios", "Radios"], ["questions", "Questions"]] : []),
        ]
      : []),
    ...(b ? [["targets", "Related boards"]] : []),
  ];
  const siblings = (
    <SectionNav label="Build resources">
      <a href="/flash">Flash firmware</a>
      <a href="/how-to-flash">Board guides</a>
      <a href="/chips">Projects by chip</a>
      <a href="/compare#board-pairs">Compare boards</a>
      <a href="/platforms">Platforms</a>
      <a href="/directory">Directory</a>
    </SectionNav>
  );
  return (
    <div className="wrap blockpad program">
      <Intro
        path={path}
        detail={!!sections.length}
        media={
          pair && (
            <div className="lead-media compare-media">
              {[pair.a, pair.b].map((board) => (
                <a
                  key={board.slug}
                  href={board.source}
                  title={"Official hardware reference · " + board.name}
                >
                  <img
                    src={board.image}
                    alt=""
                    width="260"
                    height="200"
                    {...thumbnailProps(
                      board.image,
                      "(max-width: 760px) 40vw, 230px",
                    )}
                    loading="eager"
                    fetchPriority="high"
                  />
                  <span>{board.name}</span>
                </a>
              ))}
            </div>
          )
        }
        image={b?.image ?? example?.image}
        caption={
          b ? (
            <a href={b.source}>Official hardware reference · {b.name}</a>
          ) : (
            example && (
              <a href={example.source}>
                Example board · {example.name} · Image source
              </a>
            )
          )
        }
        actions={
          (b || c || pair) && (
            <div className="lead-actions">
              {b && (
                <ActionLink primary href={"/flash/" + b.slug}>
                  Open the USB flasher
                </ActionLink>
              )}
              {c && (
                <ActionLink primary href="#browse">
                  Browse {c.rows.length} projects
                </ActionLink>
              )}
              {pair && (
                <ActionLink primary href="#hardware">
                  Compare specifications
                </ActionLink>
              )}
            </div>
          )
        }
      />
      {(b || lesson || path === "/newsletter/pack") && <EditorialDates path={path} />}
      {!sections.length && siblings}
      <Schema path={path} objects={objects} />
      {(path === "/chips/esp32-c3" || path === "/newsletter/pack") && (
        <p>
          Choosing firmware for an Xteink X3 or original X4? Compare
          {" "}<a href="/projects/crosspoint-reader--crosspoint-reader">CrossPoint for dictionaries and reading progress sync</a>
          {" "}with <a href="/projects/bigbag--papyrix-reader">PapyriX and its model-specific downloads</a>.
          Check the model first. The X4 Pro and Classic use a different chip.
        </p>
      )}
      <ReadingLayout items={sections}>
        {path === "/newsletter/pack" && <Pack />}
        {path === "/chips" && <CardGrid items={destinations(chips)} />}
        {path === "/how-to-flash" && <GuideLinks />}
        {path === "/how-to-flash" && (
          <Panel id="stm32" title="STM32 in the browser">
            <p>
              The ESP32 guides above use USB serial. STM32 boards are usually
              programmed through a debug probe.{" "}
              <a href="/software/cpq--stm32">
                Sergey Lyubka's STM32 browser IDE
              </a>{" "}
              edits, builds, flashes and debugs STM32 firmware in one desktop
              Chrome, Edge or Opera tab, using an ST-LINK or J-Link probe. The
              author's own code has no stated license.
            </p>
          </Panel>
        )}
        {b && (
          <>
            <Panel id="board" title={b.brand + " / " + b.chip}>
              <p>
                {b.spec?.summary || b.note}{" "}
                <MerchantLink href={b.officialUrl} name={b.name} placement="inline">Official board reference</MerchantLink>
              </p>
              {b.spec && (
                <p>
                  {b.spec.usb}. {b.spec.knownGotchas}
                </p>
              )}
            </Panel>
            <Heading id="steps">Before and after the write</Heading>
            <ol>
              {steps(b).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <Firmware b={b} />
          </>
        )}
        {pair && (
          <>
            <Heading id="choice">When to pick each board</Heading>
            {[pair.a, pair.b].map((x) => (
              <section className="board-choice" key={x.slug}>
                <h3>{x.name}</h3>
                <p>
                  {x.spec.summary} {x.spec.knownGotchas}
                </p>
              </section>
            ))}
            <Heading>Hardware side by side</Heading>
            {matrix(
              ["Specification", pair.a.name, pair.b.name],
              [
                ["MCU", pair.a.chip, pair.b.chip],
                ...(
                  [
                    "cpu",
                    "ram",
                    "flash",
                    "psram",
                    "display",
                    "gpioAndInterfaces",
                    "usb",
                  ] as const
                ).map((k, i) => [
                  [
                    "Processor",
                    "RAM",
                    "Flash",
                    "PSRAM",
                    "Display",
                    "Interfaces",
                    "USB",
                  ][i],
                  pair.a.spec[k],
                  pair.b.spec[k],
                ]),
                [
                  "Firmware options",
                  String(pair.a.apps.length),
                  String(pair.b.apps.length),
                ],
                [
                  "Documentation",
                  pair.a.spec.docsUrl + "|" + pair.a.brand,
                  pair.b.spec.docsUrl + "|" + pair.b.brand,
                ],
              ],
              "hardware",
            )}
            <BoardLinks list={[pair.a, pair.b]} />
            <Firmware b={pair.a} />
            <Firmware b={pair.b} />
          </>
        )}
        {!lesson && faq.length > 0 && (
          <>
            <Heading id="questions">Common questions</Heading>
            <Questions items={faq} />
          </>
        )}
        {c && (
          <>
            <Heading id="on-the-bench">{c.chip} on the bench</Heading>
            <p>
              {example?.spec && (
                <>
                  The <MerchantLink name={example.name} placement="comparison_table" href={example.spec.docsUrl}>{example.name}</MerchantLink> uses{" "}
                  {c.chip} with {example.spec.cpu} and {example.spec.flash}{" "}
                  flash.{" "}
                </>
              )}{" "}
              A chip match is a starting point. Confirm the board revision,
              memory layout and peripheral wiring in the project documentation.
            </p>
            <Projects rows={c.rows} path={path} />
            <Heading id="firmware">Matching firmware targets</Heading>
            <BoardLinks list={c.matches} />
            {lesson && <>
              <ChipLesson kit={lesson.kit} />
              <Heading id="questions">Common questions</Heading>
              <Questions items={faq} />
            </>}
          </>
        )}
        {b && (
          <>
            <Heading id="targets">Other {b.chip} targets</Heading>
            <BoardLinks
              list={boards
                .filter((x) => x.chip === b.chip && x !== b)
                .slice(0, 3)}
            />
            <CardGrid
              items={destinations(
                pairs.filter((p) => p.a.slug === b.slug || p.b.slug === b.slug),
              )}
            />
          </>
        )}
        {(b || pair) && (
          <CardGrid
            items={destinations(
              chips.filter((x) =>
                [b?.chip, pair?.a.chip, pair?.b.chip].includes(x.chip),
              ),
            )}
          />
        )}
        {sections.length > 0 && siblings}
      </ReadingLayout>
    </div>
  );
}
