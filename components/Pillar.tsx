import { index } from "@/lib";
import { projects } from "@/lib/catalog";
import { repositoryPhoto } from "@/lib/cardMedia";
import { pillars, type Pillar } from "@/lib/pillars";
import { SectionHeading } from "./LibraryKit";
import { Scene } from "./Scene";
import styles from "./Pillar.module.css";

type Props = { pillar: Pillar };

export function PillarHero({ pillar }: Props) {
  return (
    <section className={styles.hero} id="key-facts">
      <div className={styles.gallery} data-kind={pillar.kind}>
        {pillar.kind === "guide" && (
          <div className={styles.sceneCrop}>
            <Scene variant="frame" eager art={pillar.heroArt} />
          </div>
        )}
        {pillar.heroProjects.map(slug => {
          const project = projects.find(item => item.slug === slug)!;
          const credit = project.repo.split("/")[0];
          return (
            <figure key={slug}>
              <a href={"/projects/" + slug}>
                <img width="400" height="300" src={repositoryPhoto(project.repo)} alt={project.name} />
              </a>
              <figcaption><a href={project.url}>{credit}</a></figcaption>
            </figure>
          );
        })}
      </div>
      <div className={styles.facts}>
        <SectionHeading id="facts">Key facts</SectionHeading>
        <dl>
          {pillar.keyFacts.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <a href={pillar.source[1]}>{pillar.source[0]}</a>
      </div>
    </section>
  );
}

export function PillarDiagram({ pillar }: Props) {
  const { steps, caption } = pillar.diagram;
  return (
    <section className={styles.diagram}>
      <SectionHeading id="build-diagram">How it works</SectionHeading>
      <figure>
        {[false, true].map(compact => (
          <svg
            key={String(compact)}
            className={compact ? styles.compact : styles.wide}
            viewBox={compact ? "0 0 212 " + (steps.length / 2 * 94 - 18) : "0 0 " + (steps.length * 114 - 16) + " 76"}
            role="img"
            aria-label={steps.join(" then ")}
          >
            {steps.map((step, i) => {
              const row = compact ? Math.floor(i / 2) : 0;
              const reverse = row % 2 === 1;
              const column = compact ? (reverse ? 1 - i % 2 : i % 2) : i;
              return (
                <g key={step} transform={`translate(${column * 114 + 1} ${row * 94 + 1})`}>
                  {i > 0 && (
                    <path
                      d={compact && i % 2 === 0
                        ? "M48 -17v14l-5 -5m5 5 5-5"
                        : reverse ? "M111 37H99l5 -5m-5 5 5 5"
                        : "M-15 37h12l-5 -5m5 5-5 5"}
                      stroke="currentColor"
                      fill="none"
                    />
                  )}
                  <rect width="96" height="74" rx="10" />
                  <text x="48" y="26" textAnchor="middle">0{i + 1}</text>
                  <text x="48" y="51" textAnchor="middle">{step}</text>
                </g>
              );
            })}
          </svg>
        ))}
        <figcaption>{caption}</figcaption>
      </figure>
    </section>
  );
}

function category(path: string) {
  switch (path.split("/")[1]) {
    case "guides": case "blog": case "compare": case "lessons":
      return "Guides and comparisons";
    case "charts": case "glossary": case "pinouts":
      return "Charts and reference";
    case "tools": case "pcb-tools": case "esp32-build-planner": case "fab-mcps":
      return "Tools and calculators";
    case "projects": return "Catalog projects";
    case "products": case "platforms": case "collections": return "Hardware and collections";
    case "software": case "mcp": return "Software and libraries";
    case "authors": return "Project creators";
    case "research": case "discoveries": return "Research and discoveries";
    default: return "More resources";
  }
}

export function PillarClusterDirectory({ pillar }: Props) {
  const groups = new Map<string, string[]>();
  for (const path of pillar.paths) {
    const label = category(path);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(path);
  }
  for (const paths of groups.values()) {
    paths.sort((a, b) => index.get(a)!.name.localeCompare(index.get(b)!.name, "en"));
  }
  return (
    <section id="workbench" className={styles.directory}>
      <SectionHeading>Explore {pillar.label}</SectionHeading>
      {Array.from(groups, ([label, paths]) => (
        <div key={label}>
          <h3>{label} <small>({paths.length})</small></h3>
          <ul>
            {paths.map(path => <li key={path}><a href={path}>{index.get(path)!.name}</a></li>)}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function RelatedPillars({ current }: { current?: string }) {
  return (
    <section id={current ? "other-guides" : "paths"}>
      <SectionHeading>{current ? "Related build guides" : "Choose a build path"}</SectionHeading>
      <div className={styles.links}>
        {pillars.filter(p => p.href !== current).map(p => (
          <a href={p.href} key={p.slug}>
            <Scene art={p.heroArt} />
            <span>{p.label}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
