import { checklist, reports } from "@/lib/pillars/content/vibe-hardware-lessons";
import { SectionHeading } from "./LibraryKit";
import styles from "./BuildReports.module.css";

export function BuildReports() {
  return (
    <>
      <section id="preflight" className={styles.checks}>
        <SectionHeading>PCB preflight checklist</SectionHeading>
        <p>Work through these 38 checks in order. Each name links to the report behind the check.</p>
        <p>If the board is artwork rather than a circuit, convert the image with the <a href="/tools/pcb-art">image to PCB art converter</a> and check the layer rules in the <a href="/guides/pcb-art">PCB art guide</a> before you export Gerbers.</p>
        {checklist.map(({ name, items }) => (
          <div key={name}>
            <h3>{name}</h3>
            <ol start={items[0].number}>
              {items.map(({ number, text, refs }) => (
                <li key={number}>
                  {text}
                  <div className={styles.refs}>
                    {refs.map(ref => <a key={ref} href={reports[ref].url}>{ref}</a>)}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
      <section id="reports">
        <SectionHeading>{Object.keys(reports).length} build reports</SectionHeading>
        <p>These accounts include factory tests, enclosure prints and firmware trials. Costs and timing appear where the builders reported them.</p>
        <div className={styles.grid}>
          {Object.values(reports).map(r => (
            <article key={r.url}>
              <h3>{r.title}</h3>
              <a href={r.url}>{r.author}</a>
              <p><strong>{r.outcome}.</strong> {r.lesson}</p>
              <div className={styles.details}>
                <div>Tools · {r.tools}</div>
                <div>Fab · {r.fab}</div>
                {r.order && <div>{r.order}</div>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
