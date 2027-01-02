import { DemoCard } from "@/components/DemoCard";
import { demos } from "@/lib/demos";
import styles from "./pcb-art-guide.module.css";

export function ShapedPcbArt({ artist }: { artist?: "sourcode" | "vee" }) {
  const sour = demos.find(
    (d) => d.postId === "2139031914250195386" && !d.unavailable,
  );
  const vee = demos.find(
    (d) => d.postId === "2138239930627448840" && !d.unavailable,
  );
  return (
    <>
      {artist !== "vee" && sour && (
        <section className={styles.example} aria-labelledby="sourcode-pcb-art">
          <div>
            <h3 id="sourcode-pcb-art">
              SourCode: make the outline part of the art
            </h3>
            <p>
              <a
                href={sour.creatorUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                SourCode (@SourCode2026)
              </a>{" "}
              made a butterfly-shaped board and two angular boards that share
              one circular diagram.
            </p>
            <p>
              Try this: draw the silhouette on Edge.Cuts first, and leave extra
              board around corners and narrow tabs.
            </p>
            <p>
              <a href="/reels/2139031914250195386">
                See SourCode's four photos
              </a>{" "}
              or{" "}
              <a href="/tools/pcb-art-studio">
                sketch a layered design in PCB Art Studio
              </a>
              .
              {artist === "sourcode" ? (
                <>
                  {" "}
                  For wearable examples, see{" "}
                  <a href="/guides/pcb-art/badges#vee-pcb-art">
                    Vee's PCB badges
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>
          <div className={styles.clips}>
            <DemoCard demo={sour} />
          </div>
        </section>
      )}
      {artist !== "sourcode" && vee && (
        <section className={styles.example} aria-labelledby="vee-pcb-art">
          <div>
            <h3 id="vee-pcb-art">
              Vee: color and copper as graphic design
            </h3>
            <p>
              <a
                href={vee.creatorUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Vee (@bonecato)
              </a>{" "}
              shared seven PCB art images, including muShenzhen badges that
              reuse one layout in four mask colors and the Eden Engine card by{" "}
              <a href="https://x.com/greater_expanse/status/2139022885503037793" target="_blank" rel="noopener noreferrer">@greater_expanse</a>.
            </p>
            <p>
              Try this: for a badge series, keep the outline and type sizes
              fixed, and change only the mask color and label.
            </p>
            <p>
              <a href="/reels/2138239930627448840">See Vee's seven images</a>.
              {artist === "vee" ? (
                <>
                  {" "}
                  See also{" "}
                  <a href="/guides/pcb-art/wall-art#sourcode-pcb-art">
                    SourCode's shaped PCB art
                  </a>
                  .
                </>
              ) : null}
            </p>
          </div>
          <div className={styles.clips}>
            <DemoCard demo={vee} />
          </div>
        </section>
      )}
    </>
  );
}
