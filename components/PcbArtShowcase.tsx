import { ActionLink } from "@/components/ShellKit";
import { PcbIcon } from "@/components/PcbIcon";
import {
  marketPath,
  originals,
  originalPath,
  originalTitle,
  originator,
} from "@/lib/pcb-art-studio/originals";
import { printFor } from "@/lib/pcb-art-studio/prints";
import { studioPath } from "@/lib/pcb-art-studio/share";
import styles from "./PcbArtShowcase.module.css";

export function PcbArtShowcase() {
  const [texas, fuji, lake, , luna, helios] = originals;
  const hero = printFor(fuji);
  return (
    <section className={"shelf " + styles.showcase} aria-labelledby="pcb-art">
      <div className={styles.lead}>
        <div className={styles.copy}>
          <div className={styles.byline}>{originator}</div>
          <h2 id="pcb-art">
            PCB Art Studio <br />
            &amp; Marketplace
          </h2>
          <p>
            Make a print in copper, ink and gold. Start with your own image or
            remix a board.
          </p>
          <div className={styles.actions}>
            <ActionLink href={studioPath} primary>
              Design your own <PcbIcon name="arrow" size={16} />
            </ActionLink>
            <ActionLink href={marketPath}>Shop the marketplace</ActionLink>
          </div>
        </div>
        <a href={originalPath(fuji)} className={styles.hero}>
          <img
            alt={hero.alt}
            width={720}
            height={720}
            src={hero.small}
            srcSet={hero.small + " 720w, " + hero.front + " 1226w"}
            sizes="(max-width: 700px) 64vw, 32vw"
            loading="lazy"
            decoding="async"
            fetchPriority="low"
          />
          <span>
            {originalTitle(fuji)} <PcbIcon name="external" size={16} />
          </span>
        </a>
      </div>
      <div className={styles.rail}>
        {[texas, helios, lake, luna].map((item) => {
          const work = printFor(item);
          return (
            <a href={originalPath(item)} key={item.slug}>
              <div className={styles.print} data-tone={item.tone}>
                <img
                  src={work.small}
                  data-landmark={!!item.archive}
                  alt=""
                  width={work.w}
                  height={work.h}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                />
              </div>
              <strong>
                {item.name}
                <PcbIcon name="external" size={17} />
              </strong>
              <small>{item.edition || work.format}</small>
            </a>
          );
        })}
      </div>
    </section>
  );
}
