import { MemberSave } from "@/components/MemberSave";
import { BuildReports } from "./BuildReports";
import { EditorialDates } from "@/components/EditorialDates";
import { MerchantLink } from "@/components/MerchantLink";
import { SaveProject, Workbench } from "./Workbench";
import { pageDates } from "@/lib/pageDates";
import { pillars } from "@/lib/pillars";
import { RelatedPillars, PillarHero, PillarDiagram, PillarClusterDirectory } from "./Pillar";
import { PrintCost } from "./PrintCost";
import { Divider } from "./Divider";
import Engineering, { OhmCalculator } from "./Engineering";
import LengthConverter from "./LengthConverter";
import { CodeBlock } from "./CodeBlock";
import { InlineNotes } from "./Subscribe";
import { merchant } from "@/lib/merchant";
import { browserProjects, appPath } from "@/lib/flash";
import { ShareKit } from "@/components/ShareKit";
import { DemoStrip } from "@/components/DemoStrip";
import { CollectionHighlights } from "@/components/CollectionHighlights";
import { ReadingLayout, ReadingLinks, KeyFacts } from "./ReadingKit";
import { learningLinks } from "@/lib/reading";
import {
  SectionNav,
  Breadcrumb,
  DetailIntro,
  PageHero,
  RepositoryOwner,
} from "@/components/PageKit";
import { ActionLink } from "@/components/ShellKit";
import { WearableMedia } from "./WearableMedia";
import { MediaCredit } from "@/components/MediaCredit";
import { VoiceDetails } from "./VoiceDetails";
import { featured, wearablePath, wearables } from "@/lib/wearables";
import { Table } from "./Table";
export { Table };
import { DailyLinks } from "./DailyTeaser";
import { BuildPack } from "./BuildPack";
import { BuildLogs } from "./BuildLogs";
import { logs } from "@/lib/build-logs";
import { CardGrid, Questions, SectionHeading } from "@/components/LibraryKit";
import { packBoards } from "@/lib/buildPacks";
import { Purchase } from "./Purchase";
import { foreground, sceneFor } from "@/lib/sceneFor";
import { Scene } from "./Scene";
import { Connections } from "./Connections";
import "./bench.css";
import { products, software, productPath } from "@/lib/bench";
import { platformsFor } from "@/lib/membership";

import research from "@/data/research.json";
import { posts } from "@/lib/blog";
import { Photo } from "@/components/Photo";
import { Logo } from "@/components/Logo";
import { furtherReading } from "@/lib";
import { Arrow } from "@/components/Arrow";
import { Library } from "./Rails";
import { type Resource, checked } from "@/lib/resources";
import { boards } from "@/lib/spec";
import { index, base } from "@/lib";
import { projects, projectCard, evidence, sitesList } from "@/lib/catalog";

import { Build, faqFor } from "./Build";
import { ProjectMotion } from "./ProjectMotion";
import { Icon } from "./Icon";
import { Avatar } from "./Avatar";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { profiles } from "@/lib/profiles";
import { sources, identity, owner, accountsBySlug } from "@/lib/source";
import Instruments, { Copy } from "./Instruments";
import { WireDrop } from "./WireDrop";
import { Chart } from "./Charts";
import { Schema } from "./Schema";
import Subscribe from "./Subscribe";
export function CollectionPage({
  path,
  children,
}: {
  path: string;
  children: React.ReactNode;
}) {
  const directory = path.split("/")[1] === "directory";
  const category =
    path === "/directory/board" ? "pcb-tools" : path.split("/").pop()!;
  const group =
    path === "/directory"
      ? "all"
      : path === "/esp32-projects"
        ? "esp32-projects"
        : path === "/directory/body"
          ? "cad"
          : path === "/directory/board"
            ? "pcb-tools"
            : /^\/(directory|esp32-projects)\//.test(path)
              ? path.split("/")[2]
              : "";
  return (
    <div
      className={directory ? "wrap blockpad directory-grid" : "wrap blockpad"}
    >
      {directory && <Library path={path} />}
      <div className="collection">
        <Intro path={path} detail={path.startsWith("/lessons/")} />
        {path === "/directory/body" && <SectionNav label="Component models"><a href="/software/electronic-parts-3d">Electronic Parts 3D</a></SectionNav>}
        {path === "/tools" && (
          <SectionNav label="Hardware calculators">
            <a href="/tools/pcb-art-studio">PCB Art Studio</a>
            <a href="/tools/3d-print-cost-calculator#convert">3D print cost</a>
            <a href="/tools/ohm-law-calculator#convert">Ohm’s law</a>
            <a href="/tools/pcb-trace-width-calculator#convert">IPC-2221 trace width</a>
            <a href="/tools/voltage-divider-calculator#convert">Voltage divider</a>
            <a href="/tools/led-resistor-calculator#convert">LED resistor</a>
            <a href="/charts/wire-gauge-amp-chart#convert">Wire voltage drop</a>
            <a href="/tools/battery-life-calculator#convert">Battery life</a>
          </SectionNav>
        )}
        {!path.startsWith("/lessons/") && (
          <CollectionHighlights group={group} category={category} />
        )}
        {children}
      </div>
    </div>
  );
}

export function Intro({
  path,
  detail,
  media,
  image,
  caption,
  actions,
}: {
  path: string;
  detail?: boolean;
  media?: React.ReactNode;
  image?: string;
  caption?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const page = index.get(path)!;
  const section = path.split("/")[1];
  const parent =
    path.split("/").length > 2 ? index.get("/" + section) : undefined;
  return (
    <div className="intro">
      <Breadcrumb parent={parent ? [parent.href, parent.name] : undefined}>
        {page.name}
      </Breadcrumb>
      <PageHero
        detail={detail}
        media={media}
        image={image}
        caption={caption}
        details={actions}
        art={section === "directory" ? "featured-projects" : sceneFor(path)}
        summary={page.summary}
      >
        {page.name}
      </PageHero>
    </div>
  );
}
export function Related({ hrefs }: { hrefs: string[] }) {
  return (
    <ReadingLinks
      id="related"
      title="Related reading"
      compact
      items={[...new Set(hrefs)].map((h) => ({
        href: h,
        title: index.get(h)?.name || h,
        meta: h.split("/")[1].replaceAll("-", " "),
      }))}
    />
  );
}
export function Article({ r, badge, afterNote }: { r: Resource; badge?: React.ReactNode; afterNote?: (heading: string) => React.ReactNode }) {
  const path = "/" + r.section + "/" + r.slug,
    chart = r.section === "charts",
    tool = r.section === "tools",
    compare = r.section === "compare",
    guide = r.section === "guides";
  const updated = r.referenceTitle && pageDates(path)?.modifiedTime;
  const pillar = pillars.find(p=>p.href===path);
  const pillarReference: Record<string, string> = {
    "electronics-fundamentals-and-calculators": "Electronics calculators and what each one checks",
    "prototype-to-manufacturing": "PCBA prototype stages from bench proof to production",
    "prompt-to-hardware-prototype": "Prompt to prototype stages, costs and timing",
    "open-source-wearable-hardware": "Open source smartwatch, ring, glasses and earable starting points",
    "physical-ai-and-open-robotics": "Open source robotics platforms compared",
  };
  const url = base + path;
  const faq = {
    "@type": "FAQPage",
    mainEntity: r.faq.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  };
  const lessons = guide && r.slug === "vibe-hardware-lessons";
  const wire = r.slug === "wire-gauge-amp-chart";
  const ohm = r.slug === "ohm-law-calculator";
  const main = {
    "@type": chart ? "Dataset" : pillar || ohm || lessons ? "Article" : "TechArticle",
    name: r.title,
    headline: r.title,
    url,
    description: r.answer,
    author: {
      "@type": "Person",
      name: "Sameer Sontakey",
      url: base + "/about",
    },
    citation: r.sources.map((x) => x[1]),
    ...(chart ? { variableMeasured: r.headers } : {}),
  };
  const schema: object[] = [main, faq];
  const converter = r.slug === "mm-to-mil-converter";
  const calculator = tool && r.slug.endsWith("-calculator") && ["3d-print-cost-calculator","voltage-divider-calculator","ohm-law-calculator","pcb-trace-width-calculator","led-resistor-calculator","battery-life-calculator"].includes(r.slug);
  const simulation = r.slug === "esp32-simulator";
  const sourceDate = r.checkedOn === undefined ? checked : r.checkedOn;
  if(converter || calculator) schema.push({"@type":"WebApplication",name:r.title,url,applicationCategory:"UtilitiesApplication",operatingSystem:"Any",isAccessibleForFree:true});
  if (r.steps)
    schema.push({
      "@type": "HowTo",
      name: r.title,
      step: r.steps.map((text, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        text,
      })),
    });
  const cite =
    "ShipAtoms. “" +
    r.title +
    ".” Checked " +
    (sourceDate ?? checked) +
    ". " +
    url +
    "#specifications";
  const sub = (
    <Subscribe
      source="content"
      topic={chart ? "chart" : tool ? "tool" : "comparison"}
    />
  );
  const docs = guide || r.section === "glossary";
  const tableRows = compare && r.overview
    ? [r.rows[0], ...r.overview, ...r.rows.slice(1)]
    : r.rows;
  const links = guide ? learningLinks(path) : [];
  const sections = [
    ...(calculator?[["convert","Calculator"]]:[]),
    ...(converter?[["convert","Converter"]]:[]),
    ...(lessons ? [["preflight", "PCB preflight checklist"], ["reports", "Build reports"]] : wire ? [] : [["key-facts", "Key facts"]]),
    ...(pillar ? [["build-diagram", "How it works"]] : []),
    ...(r.stepsTitle ? [["steps", r.stepsTitle]] : []),
    ["reference", r.referenceTitle ?? (pillar ? pillarReference[pillar.slug] ?? "Reference table" : compare ? "At a glance" : "Reference table")],
    ...(wire ? [["convert", "DC voltage drop"]] : []),
    ...(r.slug === "esp32-pinout" ? [["headers", "Header reference"]] : []),
    ...(r.steps && !pillar && !r.stepsTitle ? [["steps", "Release steps"]] : []),
    ...(wire || pillar || ohm || lessons || r.noteTables
      ? r.notes.flatMap(([name], i) => name.startsWith("### ") ? [] : [["note-" + (i + 1), name]])
      : r.notes.length ? [["note-1", "Notes"]] : []),
    ...(chart ? [["cite", "Citation"]] : []),
    ...(pillar ? [["workbench","Tools and reading"]] : []),
    ["faq", "Common questions"],
    ["references", "Sources"],
    ...(tool ? [["examples", "Projects"]] : []),
    ...(links.length ? [["practice", "Try it yourself"]] : []),
    ["related", "Related reading"],
    ...(pillar ? [["other-guides","Build guides"]] : []),
  ];
  const content = (
    <article className={docs ? "reading" : "wrap reading"}>
      <Schema path={path} objects={schema} />

      <Intro
        path={path}
        detail
        actions={
          [
            "gerbers",
            "cpl-pick-and-place",
            "erc-drc",
            "dfm-dfa",
            "layers",
            "prompt-to-pcb",
            "kicad-vs-altium-monkey",
            "pcb-fab-capabilities-matrix",
            "pcb-trace-width-current-chart",
          ].includes(r.slug) && (
            <div className="lead-actions">
              <ActionLink href="/pcb-tools">
                Compare PCB viewers and converters
              </ActionLink>
            </div>
          )
        }
      />
      {pillar && <EditorialDates path={path} />}
      <ReadingLayout items={sections}>
        {converter && <LengthConverter />}
        {r.slug === "3d-print-cost-calculator" ? <PrintCost /> : r.slug === "voltage-divider-calculator" ? <Divider /> : ohm ? <OhmCalculator /> : calculator && <Engineering id={r.slug} />}
        {lessons ? <BuildReports /> : pillar ? (
          <>
            {badge}
            <PillarHero pillar={pillar} />
            <PillarDiagram pillar={pillar} />
          </>
        ) : wire ? null : (
          <aside className="key" id="key-facts">
            <small>KEY FACTS{updated && <> · Updated <time dateTime={updated}>{updated}</time></>}</small>
            <KeyFacts
              rows={
                r.slug.includes("heat-set")
                  ? r.rows.slice(2, 4)
                  : r.rows.slice(0, 2)
              }
              headers={
                r.slug.includes("heat-set")
                  ? ["", "Length", "OD", "Bore"]
                  : r.headers
              }
              unit={r.slug.includes("heat-set") ? " mm" : ""}
            />
            <a href="#references">
              {r.sources[0][0]}
              {r.sources.length > 1
                ? " + " + (r.sources.length - 1) + " more"
                : ""}{" "}
              ↓
            </a>
          </aside>
        )}
        {tool && (
          <>
            {!converter && !calculator && !simulation && <Instruments id={r.slug} />}
            {sub}
          </>
        )}
        {chart && !wire && (
          <>
            <Chart
              trace={r.slug === "pcb-trace-width-current-chart"}
              headers={r.headers}
              rows={r.rows}
            />
            {sub}
          </>
        )}
        {r.pair && (
          <div className="duo">
            {r.pair.map((x, i) => {
              const item = sitesList.find(
                (c) => c.img === "/snapshots/" + x + ".webp",
              );
              return (
                <MerchantLink name={x} placement="comparison_table"
                  key={x}
                  href={
                    r.slug.startsWith("esp32-")
                      ? boards[i + 1].url
                      : item?.href || r.sources[i][1]
                  }
                >
                  <Scene variant="frame" eager art="devices">
                    {r.slug.startsWith("esp32-") ? (
                      <img
                        className="boardpair"
                        width={[531, 396][i]}
                        height={[386, 324][i]}
                        loading="eager"
                        fetchPriority="high"
                        alt={boards[i + 1].name}
                        src={"/board-" + (i + 1) + ".webp"}
                      />
                    ) : (
                      <img
                        loading="eager"
                        fetchPriority="high"
                        alt={x + " website"}
                        src={item?.img || "/silicon.webp"}
                      />
                    )}
                  </Scene>
                  <span>
                    {item?.logo && <Logo className="logo" name={item.logo} />}
                    {r.headers[i + 1]} <Arrow />
                  </span>
                </MerchantLink>
              );
            })}
          </div>
        )}
        {r.stepsTitle && r.steps && (
          <section id="steps">
            <SectionHeading>{r.stepsTitle}</SectionHeading>
            <ol>{r.steps.map(step => <li key={step}>{step}</li>)}</ol>
          </section>
        )}
        <section id="reference" className={wire ? "wire-chart" : undefined}>
          <SectionHeading>
            {r.referenceTitle || (converter ? "PCB fab quick reference" : compare
              ? "At a glance"
              : pillar
                ? pillarReference[pillar.slug] ?? "Reference table"
                : r.slug === "prompt-to-pcb"
                  ? "PCB design checklist stages"
                  : guide
                    ? "What should I compare?"
                    : "Reference table")}
          </SectionHeading>
          {wire && <p>
            <a href={r.sources[0][1]}>PowerStream’s chassis amps</a> apply to individual wires in air.
            They are guidelines, not fuse sizes or bundle ratings. Diameter (Ø), area and resistance are
            estimates for bare solid copper from <a href={r.sources[1][1]}>NBS Handbook 100</a>.
            {" "}<a href="#convert">Check voltage drop</a>
          </p>}
          <Table
            headers={r.headers}
            rows={tableRows}
            grouped={!!r.overview}
            stackOnMobile={docs || compare}
          />
          {(compare || chart || tool) && (
            <Copy
              text={[r.headers, ...tableRows]
                .map((x) => x.join("\t"))
                .join("\n")}
              chart={chart}
            />
          )}
          {compare && (
            <>
              <small className="source-note">
                {sourceDate && <>Source check · {sourceDate} ·{" "}</>}
                <a href="#references">View evidence ↓</a>
              </small>
              {sub}
            </>
          )}
        </section>
        {wire && <WireDrop />}
        {r.slug === "esp32-pinout" && (
          <section id="headers">
            <SectionHeading>Header reference</SectionHeading>
            {boards.map((board, i) => (
              <details key={board.name}>
                <summary>{board.name} ↓</summary>
                <Table
                  headers={["Header", "Label", "Type", "Functions"]}
                  rows={board.pins}
                  id={"header-" + i}
                />
              </details>
            ))}
          </section>
        )}
        {r.steps && !r.stepsTitle && (
          <section id="steps">
            {pillar ? <h3 className="section-heading">Release checks before you order the board</h3> : r.slug === "prompt-to-pcb" ? <SectionHeading>PCB design checklist before release</SectionHeading> : <SectionHeading>How do I release the board?</SectionHeading>}
            <ol>
              {r.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </section>
        )}
        {r.notes.map(([name, txt], i) => {
          const sub = name.startsWith("### ");
          const heading = sub ? name.slice(4) : name;
          return (
          <section key={name} id={"note-" + (i + 1)}>
            {sub ? <h3 className="section-heading">{heading}</h3> : <SectionHeading>{heading}</SectionHeading>}
            <p>{txt.split(/(\[[^\]]+\]\(\/[a-z0-9_/-]+\))/g).map((part, index) => {
              const link = /^\[([^\]]+)\]\((\/[a-z0-9_/-]+)\)$/.exec(part);
              return link ? <a key={index} href={link[2]}>{link[1]}</a> : part;
            })}{r.noteSources?.[i]?.map(n => {
              const [label, href] = r.sources[n];
              return <span key={href}> <MerchantLink name={label} href={href}>{label}</MerchantLink></span>;
            })}</p>
            {afterNote?.(name)}
            {r.noteTables?.[name] && <Table {...r.noteTables[name]} stackOnMobile />}
            {r.code?.[i] && <CodeBlock text={r.code[i]} label={name} />}
          </section>
          );
        })}
        {chart && (
          <section id="cite">
            <SectionHeading>Cite or reuse this</SectionHeading>
            <p>{cite}</p>
            <Copy text={cite} label="Copy citation" />
          </section>
        )}
        {pillar && <PillarClusterDirectory pillar={pillar} />}
        <section id="faq">
          <SectionHeading>Frequently asked questions</SectionHeading>
          <Questions expanded items={r.faq} />
          {wire && <p>Compare the <a href={r.sources[0][1]}>chassis figures</a> with <a href={r.sources[2][1]}>Cerrowire’s building wire table</a> before interpreting the 14 AWG example.</p>}
        </section>
        <section id="references">
          <SectionHeading>References</SectionHeading>
          {sourceDate && <small>Checked {sourceDate}</small>}
          {r.sources.map(([n, h]) => (
            <MerchantLink name={n} href={h} key={h}>
              {n} <Arrow />
            </MerchantLink>
          ))}
        </section>
        {tool && (
          <section id="examples">
            <SectionHeading>Apply it to a project</SectionHeading>
            <CardGrid
              items={projects
                .filter((p) => {
                  const s = sources[p.slug];
                  if (!s) return false;
                  return converter || r.slug === "pcb-trace-width-calculator" || r.slug === "fab-estimator"
                    ? !!s.files.Gerber
                    : (calculator && r.slug !== "3d-print-cost-calculator") || simulation || r.slug === "esp32-pinout"
                      ? p.chips.some((c) => c === "ESP32") &&
                        !!s.files.PlatformIO
                      : !!s.files.STL &&
                        /case|enclosure|housing/i.test(s.files.STL);
                })
                .slice(0, 3)
                .map((p) => ({
                  href: "/projects/" + p.slug,
                  title: p.repo,
                  description:
                    converter || r.slug === "pcb-trace-width-calculator" || r.slug === "fab-estimator"
                      ? "Compare the board limits before quoting " +
                        sources[p.slug].files.Gerber
                      : (calculator && r.slug !== "3d-print-cost-calculator") || simulation || r.slug === "esp32-pinout"
                        ? "Check the ESP32 header against " +
                          sources[p.slug].files.PlatformIO
                        : r.slug === "3d-print-cost-calculator" ? "Slice " + sources[p.slug].files.STL + " to estimate filament use." : "Check boss clearance in " +
                          sources[p.slug].files.STL,
                }))}
            />
          </section>
        )}
        <ReadingLinks
          id="practice"
          title="Try it yourself"
          items={links}
          compact
        />
        {wire && sub}
        <Related
          hrefs={[
            ...furtherReading(path),
            r.link,
            ...(r.related ?? []),
            ...[
              "/glossary/bits-to-atoms",
              "/guides",
              "/charts",
              "/tools",
              "/compare",
              "/directory",
            ].filter((h) => h !== path),
          ]}
        />
        {pillar && <RelatedPillars current={path}/>}
      </ReadingLayout>
    </article>
  );
  return docs ? (
    <div className="wrap docs">
      <Library path={path} />
      {content}
    </div>
  ) : (
    content
  );
}
function evidenceLabel(path: string, paths: string[]) {
  const parts = path.split("/");
  for (let depth = 1; depth < parts.length; depth++) {
    const suffix = parts.slice(-depth).join("/");
    if (
      !paths.some(
        (other) =>
          other !== path && (other === suffix || other.endsWith("/" + suffix)),
      )
    )
      return suffix;
  }
  return path;
}

export function Project({ slug }: { slug: string }) {
  const p = projects.find((p) => p.slug === slug)!,
    card = projectCard(p),
    proof = evidence[slug];
  const compatible = packBoards(slug);
  const account = accountsBySlug.get(
    sources[slug] ? owner(p) : p.repo.split("/")[0].toLowerCase(),
  );
  const ownerLabel = (
    <RepositoryOwner
      name={p.repo.split("/")[0]}
      href={account?.href || "https://github.com/" + p.repo.split("/")[0]}
      avatar={
        <Avatar name={p.repo.split("/")[0]} url={slug === "seemoo-lab--openhaystack" ? "/card-media/seemoo-lab--openhaystack.webp" : ownerAvatar(sources[slug] ? owner(p) : p.repo.split("/")[0])} />
      }
    />
  );
  // Forks can share their visible names. Keep the full revision owner in the accessible heading.
  const title = (name: string) => (
    <>
      {name}
      <span className="sr-only"> · Project {p.repo}</span>
    </>
  );
  const facts: [string, string][] = [
    ["Chip", p.chips.join(slug === "seemoo-lab--openhaystack" ? " · " : ", ")],
    ["License", p.license],
    ["Stars", p.stars.toLocaleString("en-US")],
    ["Last push", p.pushed],
  ];
  if (p.robotArt) {
    const robot = products.find((product) => product.slug === p.robotArt);
    const hasLogs = logs.some((log) => log.project === slug);
    return (
      <article className="wrap detail">
        <Schema
          path={card.href}
          objects={[
            {
              "@type": "SoftwareSourceCode",
              name: p.name,
              description: p.summary,
              codeRepository: p.url,
              url: base + card.href,
              image: base + card.img,
            },
          ]}
        />
        <Breadcrumb parent={["/directory", "Directory"]}>{p.name}</Breadcrumb>
        <DetailIntro
          context={ownerLabel}
          facts={[...facts, ["Project type", p.groups[1]]]}
          title={title(p.name)}
          summary={p.summary}
          media={<ProjectMotion project={p} />}
        >
          <div className="lead-actions">
            <ActionLink primary href={p.url}>
              <Icon kind="github" /> View on GitHub
            </ActionLink>
            <ActionLink href="/microduck">Explore Microduck</ActionLink>
            {hasLogs && <ActionLink href="#build-logs">Build logs</ActionLink>}
            <MemberSave project={p.slug} />
          </div>
          <SaveProject path={card.href} />
        </DetailIntro>
        <DemoStrip project={slug} />
        <DailyLinks path={card.href} />
        <ReadingLayout
          items={[
            ["before-build", "Before you build"],
            ["build-pack", "Build pack"],
            ...(hasLogs ? [["build-logs", "Build logs"]] : []),
            ["similar", "Related"],
            ["record", "Credits & license"],
          ]}
        >
          {robot && (
            <Photo
              reference
              src={robot.image.path}
              alt={robot.image.alt}
              caption={
                <a href={productPath(robot)}>
                  Hardware reference · {robot.name}
                </a>
              }
            />
          )}
          <SectionHeading id="before-build">Before you build</SectionHeading>
          <p>
            {software.find((s) => s.projectSlug === slug)?.usage ||
              "Check the repository’s parts list, controller and servo choice before using files from another build. Replica parts may differ from Pollen’s robot."}
          </p>
          <BuildPack slug={slug} />
          <BuildLogs project={slug} />
          <Connections href={card.href} embedded builds={[]} />
          <section id="record">
            <SectionHeading>Credits &amp; license</SectionHeading>
            <div className="project-credit">
              {ownerLabel}
              {p.license && <p>Repository license · {p.license}</p>}
              <div className="actions">
                <a href={p.url}>Source repository</a>
                <a href="/microduck">Microduck playground</a>
              </div>
              <ShareKit slug={slug} />
            </div>
          </section>
          <InlineNotes />
        </ReadingLayout>
        <Workbench current={card.href} />
        <Purchase boards={compatible.slice(0,8)} />
      </article>
    );
  }
  const reading = posts
    .filter(
      (post) =>
        post.media === slug ||
        post.workedExample === slug ||
        post.entities.some((item) => item.projectSlug === slug),
    )
    .map((post) => post.href);
  const path = card.href;
  const members = platformsFor(p);
  const platform = members[0];
  const wearable = wearables.find((x) => x.slug === slug);
  const design = featured.find((x) => x.slug === slug);
  const category =
    p.category === "AI Voice Assistants"
      ? "/collections/voice-assistants"
      : design || slug === "openearable--open-earable-2"
        ? wearablePath
        : platform && p.category === platform.name
          ? "/platforms/" + platform.slug
          : p.category_slug
            ? "/esp32-projects/" + p.category_slug
            : p.pillar
              ? "/additive-manufacturing"
              : p.groups.includes("MCP")
                ? "/fab-mcps"
                : "/vibe-manufacturing";
  const s = sources[slug],
    faq = faqFor(p);

  const profile = profiles[slug],
    summary = profile?.tagline || p.summary;
  const labels = {
    docs: "Official docs",
    demo: "Live demo",
    video: "Video",
    manufacturer: "Manufacturer reference",
  };
  const links = new Map<string, keyof typeof labels>();
  for (const group of [profile?.links, { demo: s.demo, video: s.video }]) {
    for (const [key, url] of Object.entries(group || {})) {
      if (
        typeof url === "string" &&
        /^https?:\/\//i.test(url) &&
        Object.hasOwn(labels, key) &&
        !links.has(url)
      )
        links.set(url, key as keyof typeof labels);
    }
  }
  const esp = p.groups.includes("ESP32");
  const planner = esp
    ? "/esp32-build-planner?repo=" + encodeURIComponent(p.repo)
    : platform
      ? "/build-planner?project=" + slug
      : "#build-pack";
  const firmware = browserProjects.find(
    (f) => f.repo.toLowerCase() === p.url.toLowerCase(),
  );
  const docs = [...links].find(([, k]) => k === "docs")?.[0];
  const root = proof ? p.url + "/blob/" + proof.commit + "/" : "";
  return (
    <article className="wrap detail">
      <Schema
        path={path}
        objects={[
          {
            "@type": "SoftwareSourceCode",
            name: p.name,
            description: summary,
            codeRepository: p.url,
            keywords: members.length ? members.map((x) => x.name) : undefined,
            url: base + path,
            image: base + card.img,
            author: identity(p),
            programmingLanguage: s.language || undefined,
            license: s.files.License
              ? p.url + "/blob/" + s.sha + "/" + s.files.License
              : undefined,
          },
          ...(profile
            ? [
                {
                  "@type": "TechArticle",
                  headline: p.name + " build guide",
                  description: summary,
                  url: base + path,
                  author: { "@type": "Organization", name: "ShipAtoms" },
                  about: {
                    "@type": "SoftwareSourceCode",
                    name: p.name,
                    codeRepository: p.url,
                    keywords: members.length
                      ? members.map((x) => x.name)
                      : undefined,
                  },
                  citation: p.url + "/tree/" + s.sha,
                  articleBody: [
                    ...profile.overview,
                    ...profile.howItWorks,
                  ].join(" "),
                },
              ]
            : []),
          ...(faq.length
            ? [
                {
                  "@type": "FAQPage",
                  mainEntity: faq.map(({ q, a }) => ({
                    "@type": "Question",
                    name: q,
                    acceptedAnswer: { "@type": "Answer", text: a },
                  })),
                },
              ]
            : []),
        ]}
      />
      <Breadcrumb parent={["/directory", "Directory"]}>{p.name}</Breadcrumb>
      <DetailIntro
        title={title(wearable?.name ?? p.name)}
        summary={summary}
        context={ownerLabel}
        facts={facts}
        media={<ProjectMotion project={p} />}
      >
        {slug === "crosspoint-reader--crosspoint-reader" && (
          <p>
            Using an X3 or original X4? Choose the ESP32-C3 target. The X4 Pro
            and Classic use the ESP32-S3. Check USB flashing is unlocked in the
            <a href={p.url + "#readme"}> CrossPoint instructions</a> before installing.
            For a first test, open an EPUB and try a StarDict lookup.
            Compare <a href="/projects/bigbag--papyrix-reader">PapyriX release files</a>
            {" "}or explore <a href="/chips/esp32-c3">ESP32-C3 projects</a>. See the <a href="/newsletter/pack">board selection checklist</a>.
          </p>
        )}
        {slug === "bigbag--papyrix-reader" && (
          <p>
            The X3 and original X4 share <code>papyrix-xteink-c3.bin</code>.
            The X4 Pro uses <code>papyrix-x4pro.bin</code> and the Classic uses
            {" "}<code>papyrix-x4c.bin</code>. Check the <a href={p.url + "#readme"}>model list and USB lock warning</a>
            {" "}before flashing. Compare <a href="/projects/crosspoint-reader--crosspoint-reader">CrossPoint for EPUB reading</a>
            {" "}or browse <a href="/chips/esp32-c3">ESP32-C3 projects</a>. See the <a href="/newsletter/pack">board selection checklist</a>.
          </p>
        )}
        {design && (
          <p>
            <strong>{design.status}</strong>
          </p>
        )}
        <div className="lead-actions">
          <ActionLink primary href={p.url}>
            <Icon kind="github" /> View on GitHub
          </ActionLink>
          <ActionLink href={planner}>
            {esp || platform ? "Plan this build" : "Build pack"}
          </ActionLink>
          {firmware ? (
            <ActionLink href={appPath(firmware)}>Flash</ActionLink>
          ) : (
            docs && <ActionLink href={docs}>Docs</ActionLink>
          )}
          <MemberSave project={p.slug} />
        </div>
        <SaveProject path={card.href} />
      </DetailIntro>
      <Build
        projectMedia={
          wearable ? (
            <WearableMedia repo={wearable.repo} />
          ) : (
            foreground(card.img) && (
              <Photo
                reference
                src={card.img}
                caption={
                  slug === "keven-crick--esp32-space-observatory" ? (<>Demo mode with synthetic signals. <a href={p.url + "/blob/main/docs/demo.png"}>Keven Crick / ESP32 Space Observatory</a> · GPL-3.0</>) : /^\/(products|platform-photos)\//.test(card.img) ? (
                    <MediaCredit href={card.href} src={card.img} />
                  ) : <a href={p.url}>{design?.credit ?? p.repo}</a>
                }
                alt={
                  slug === "keven-crick--esp32-space-observatory" ? "ESP32 Space Observatory demo showing simulated satellite tracks over a globe and a radio spectrum waterfall" : design
                    ? design.name + " · " + design.credit
                    : p.name +
                      (card.img.startsWith("/products/")
                        ? " compatible hardware"
                        : " repository preview")
                }
              />
            )
          )
        }
        p={p}
        compatible={compatible}
        resources={
          <div className="project-resources">
            <a href={category}>
              <Icon kind="map" />
              <span>{p.category}</span>
              <small>Category</small>
            </a>
            {members.map((x) => (
              <a key={x.slug} href={"/platforms/" + x.slug}>
                <Icon kind="chip" />
                <span>{x.name} projects</span>
                <small>Platform</small>
              </a>
            ))}
            {esp && platform && (
              <a href={"/build-planner?project=" + slug}>
                <Icon kind="pcb" />
                <span>Open in build planner</span>
                <small>Tool</small>
              </a>
            )}
            {[...links].map(
              ([url, k]) =>
                k !== "manufacturer" &&
                (firmware || url !== docs) && (
                  <a href={url} key={url}>
                    <Icon kind={k} />
                    <span>{labels[k]}</span>
                    <small>External</small>
                  </a>
                ),
            )}
            {esp && !reading.includes("/blog/agent-native-hardware") && (
              <a href="/blog/agent-native-hardware">
                <Icon kind="docs" />
                <span>Design for agents</span>
                <small>Guide</small>
              </a>
            )}
          </div>
        }
        introduction={
          <>
            <VoiceDetails slug={slug} />
            <DemoStrip project={slug} />
            {design && (
              <section className="study">
                <SectionHeading>Inside the design</SectionHeading>
                <p>{design.detail}</p>
                {design.name === "Atrium" && (
                  <p>
                    <a href="https://localforge.in">Local Forge</a> ·{" "}
                    <a href="https://certification.oshwa.org/in000108.html">
                      OSHWA IN000108
                    </a>{" "}
                    was certified on 14 November 2026 for openness only.
                    Certification does not assess safety or quality.
                  </p>
                )}
                <p>
                  {design.created && "Created " + design.created + " · "}
                  {p.stars} GitHub stars on 27 Dec 2026.
                </p>
                <p>
                  {design.name === "Torc"
                    ? "Hardware uses CERN-OHL-S-2.0, firmware uses Apache-2.0 and documentation and images use CC BY 4.0."
                    : "hardware/ and mechanical/ use CERN-OHL-S-2.0. Firmware and app" +
                      (design.name === "LOOPØ"
                        ? ", including sdk/ and protocol/,"
                        : "") +
                      " use Apache-2.0. Documentation and images use CC BY-SA 4.0."}
                </p>
                <SectionNav label="Related resources">
                  {featured
                    .filter((x) => x.slug !== slug)
                    .map((x) => (
                      <a key={x.slug} href={"/projects/" + x.slug}>
                        Compare {x.name}
                      </a>
                    ))}
                  <a href={wearablePath + "#learn"}>Follow the build path</a>
                </SectionNav>
              </section>
            )}
            {slug === "heypcb--senswear-kicad" && (
              <SectionNav label="Related resources">
                <a href={wearablePath + "#senswear"}>
                  Original SensWear platform and SDKs
                </a>
                <a href="https://github.com/Sens-Wear/hardware">
                  Original Altium designs
                </a>
              </SectionNav>
            )}
            {!design && wearables.some((x) => x.slug === slug) && (
              <a href={wearablePath}>Compare open-source wearables</a>
            )}
            {slug === "basedhardware--openglass" && (
              <SectionNav label="Related resources">
                <a href="/projects/het-bhavsar--atrium">
                  Atrium · temple sensor placement
                </a>
                <a href="/discoveries/mentra-community--mentraos">
                  MentraOS · live captions
                </a>
                <a href="/discoveries/rayl15--openvision">
                  OpenVision · phone processing
                </a>
                <a href="https://github.com/DresdenGman/QuietFrame">
                  QuietFrame · when to interrupt
                </a>
                <a href="/projects/basedhardware--omi">Omi project guide</a>
                <a href="https://github.com/BasedHardware/omi/tree/main/omiGlass">
                  Current omiGlass firmware
                </a>
                <a href="/products/seeed-studio-xiao-esp32s3-sense">
                  XIAO ESP32-S3 Sense
                </a>
                <a href="/products/seeed-studio-xiao-esp32s3">
                  Compare the base XIAO ESP32-S3
                </a>
                <a href="https://github.com/OpenSQZ/OpenGlass">
                  Separate OpenSQZ Glass project
                </a>
              </SectionNav>
            )}
            {(slug === "basedhardware--omi" ||
              slug === "het-bhavsar--atrium") && (
              <a href="/projects/basedhardware--openglass">
                Study the original OpenGlass prototype
              </a>
            )}
          </>
        }
        references={[
          ...research
            .filter((r) => r.projects.includes(slug))
            .map((r) => ({
              href: "/research/" + r.slug,
              title: r.name,
              description: r.summary,
            })),
          ...reading.map((href) => ({
            href,
            title: index.get(href)?.name || href,
            meta: "Blog",
          })),
        ]}
      >
        <BuildPack slug={slug} />
        {proof && (
          <section className="key" id="atom-ready">
            <small>◆ Atom-Ready</small>
            <p>
              Design output and a license file were present in the linked
              revision. Check the file terms and test the fit before
              fabrication.
            </p>
            <div className="flex gap-5 flex-wrap">
              {[proof.license, ...proof.files].map((x, _, paths) => (
                <a
                  key={x}
                  href={root + x.split("/").map(encodeURIComponent).join("/")}
                >
                  {evidenceLabel(x, paths)} <Arrow />
                </a>
              ))}
            </div>
          </section>
        )}
      </Build>
      <Workbench current={card.href} />
      <Purchase boards={compatible.slice(0,8)} />
      {[...links].map(
        ([url, k]) =>
          k === "manufacturer" &&
          !compatible.some(
            (b) => b.officialUrl === url || b.docsUrl === url,
          ) && (
            <details className="buy-panel" key={url}>
              <summary>{labels[k]}</summary>
              {merchant(url) && (
                <p className="buy-note">
                  ShipAtoms may earn a commission from purchases through these links.
                </p>
              )}
              <a
                href={merchant(url)?.href ?? url}
                rel={merchant(url) ? "sponsored nofollow noopener" : "noopener"}
                data-board={slug}
                data-purchase="manufacturer"
                data-merchant={new URL(url).hostname}
              >
                {new URL(url).hostname}
              </a>
            </details>
          ),
      )}
    </article>
  );
}
