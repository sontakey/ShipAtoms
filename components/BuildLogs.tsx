import { EditorialDates } from "@/components/EditorialDates";
import { ReadingLayout } from "@/components/ReadingKit";
import { CodeBlock } from "./ReadingKit";
import { logs, logCard, logPath, type BuildLog } from "@/lib/build-logs";
import { projects } from "@/lib/catalog";
import { products, productPath } from "@/lib/bench";
import { CardGrid, Panel, Specs, DetailLayout } from "./LibraryKit";
import { Breadcrumb, PageHero, SectionNav } from "./PageKit";
import { Schema } from "./Schema";
import { base } from "@/lib";
import LogFilters from "./LogFilters";

export function BuildLogs({
  project,
  device,
}: {
  project?: string;
  device?: string;
}) {
  const matches = logs.filter(
    (l) => l.project === project || l.device === device,
  );
  if (!matches.length) return null;
  return (
    <Panel title="Build logs" id="build-logs">
      {project ? (
        matches.map((l) => (
          <section className="run-report" key={l.slug}>
            <small>
              {l.date} · {l.type} · {l.outcome} · {l.seconds.toFixed(3)} s total
            </small>
            <h3>
              <a href={logPath(l)}>{l.title}</a>
            </h3>
            <p>{l.result}</p>
            <Specs
              rows={[
                ["Environment", l.environment],
                ["What broke", l.issues],
                ["Verified fix", l.fix || "None applied."],
              ]}
            />
            <a href={logPath(l)}>Full log and reproduction steps</a>
            <Community log={l} />
          </section>
        ))
      ) : (
        <CardGrid compact items={matches.map(logCard)} />
      )}
      <a href="/build-logs">Explore all build logs</a>
    </Panel>
  );
}
function Community({ log }: { log: BuildLog }) {
  if (!log.community?.length) return null;
  return (
    <section>
      <h3>Community-reported issues</h3>
      <p>
        These reports come from upstream contributors. We did not verify them in
        this run.
      </p>
      <ul>
        {log.community.map((i) => (
          <li key={i.url}>
            <a href={i.url}>{i.title}</a> · Reported by {i.reporter}
          </li>
        ))}
      </ul>
    </section>
  );
}
export function LogIndex() {
  return (
    <>
      <SectionNav label="Build resources">
        <a href="/directory">Projects</a>
        <a href="/products">Devices</a>
      </SectionNav>
      <div className="run-guide">
        {[
          [
            "Physical build",
            "Assemble parts and check what works on the bench.",
          ],
          [
            "Firmware compilation",
            "Build a flashable file without testing it on a board.",
          ],
          [
            "Software test",
            "Run code and compare its output with an expected result.",
          ],
          [
            "Simulation",
            "Send commands to a virtual device and measure its response.",
          ],
        ].map(([name, description], i) => (
          <div key={name}>
            <small>0{i + 1}</small>
            <h2>{name}</h2>
            <p>{description}</p>
          </div>
        ))}
      </div>
      <LogFilters
        runs={logs.map((l) => ({
          ...logCard(l),
          device: products.find((p) => p.slug === l.device)!.name,
          type: l.type,
          outcome: l.outcome,
          search: [
            l.project,
            l.environment,
            l.method,
            l.result,
            l.issues,
            l.fix,
            l.command,
          ].join(" "),
        }))}
      />
    </>
  );
}
export function LogDetail({ log: l }: { log: BuildLog }) {
  const p = projects.find((p) => p.slug === l.project)!,
    device = products.find((p) => p.slug === l.device)!;
  const repo = l.repository ?? p.url;
  const source = repo + "/blob/" + l.revision + "/";
  return (
    <article className="wrap blockpad">
      <Schema
        path={logPath(l)}
        objects={[
          {
            "@type": "TechArticle",
            headline: l.title,
            description: l.summary,
            datePublished: l.date,
            url: base + logPath(l),
            citation: source + l.reference,
          },
        ]}
      />
      <Breadcrumb parent={["/build-logs", "Build logs"]}>
        {device.name}
      </Breadcrumb>
      <PageHero
        detail
        image={device.image.path}
        caption={"Official hardware reference · " + device.name}
        art="research"
        summary={l.summary}
        details={
          <small>
            {l.type} · {l.outcome} · <EditorialDates label={l.date} path={logPath(l)} /> · {l.seconds.toFixed(2)} s total
          </small>
        }
      >
        {l.title}
      </PageHero>
      <SectionNav label="Test record">
        <a href={"/projects/" + p.slug}>{p.repo}</a>
        <a href={productPath(device)}>{device.name} specifications</a>
      </SectionNav>
      <ReadingLayout
        items={[
          ["result", "Results"],
          ["timing", "Timing"],
          ["repeat", "Repeat the test"],
          ["test-setup", "Test setup"],
        ]}
      >
        <DetailLayout
          aside={
            <Panel id="test-setup" title="Test setup">
              <Specs
                rows={[
                  ["Device", device.name],
                  ["Environment", l.environment],
                  [
                    "Revision",
                    <a
                      href={repo + "/tree/" + l.revision}
                      style={{ overflowWrap: "anywhere" }}
                    >
                      {l.revision}
                    </a>,
                  ],
                ]}
              />
              <p>{l.limits}</p>
            </Panel>
          }
        >
          <Panel id="result" title="What we checked">
            <p>{l.method}</p>
            <p>{l.result}</p>
            <h3>What broke</h3>
            <p>{l.issues}</p>
            {l.fix && (
              <>
                <h3>Verified fix</h3>
                <p>{l.fix}</p>
              </>
            )}
            <Community log={l} />
          </Panel>
          <Panel id="timing" title="Time on the clock">
            <Specs
              rows={l.steps.map(([name, start, time, exit]) => [
                name,
                <>
                  <strong>{time.toFixed(3)} s</strong> · Exit {exit}
                  <br />
                  Started {start} UTC
                </>,
              ])}
            />
            <p>
              {l.seconds.toFixed(3)} seconds from start to finish, including
              time between commands.
            </p>
          </Panel>
          <Panel id="repeat" title="Repeat the test">
            {l.setup ? (
              <>
                <p>
                  Check out{" "}
                  <a href={repo + "/tree/" + l.revision}>
                    {repo.split("/").pop()}
                  </a>{" "}
                  at the recorded revision. In its parent directory, create the
                  isolated environment and download the policy.
                </p>
                <CodeBlock label="Terminal" text={l.setup} />
                <p style={{ overflowWrap: "anywhere" }}>
                  Expected policy SHA-256 · {l.sha}
                </p>
                <details>
                  <summary>
                    Save this adapter as headless.py beside the checkout
                  </summary>
                  {l.adapter && (
                    <CodeBlock label="headless.py" text={l.adapter} />
                  )}
                </details>
                <p>
                  Run from the same parent directory. Compare the POSE rows at
                  frames 100, 300 and 400. The first value after simulated time
                  is X in metres.
                </p>
              </>
            ) : (
              <p>
                Check out the linked revision in a fresh directory. From the
                repository root, run
              </p>
            )}
            <CodeBlock label="Terminal" text={l.command} />
            <a href={source + l.reference}>Read the upstream test</a>
          </Panel>
        </DetailLayout>
      </ReadingLayout>
    </article>
  );
}
