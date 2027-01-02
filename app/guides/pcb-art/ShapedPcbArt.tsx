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
              How SourCode makes the board outline part of the art
            </h3>
            <p>
              Start with the silhouette.{" "}
              <a
                href={sour.creatorUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                SourCode (@SourCode2026)
              </a>{" "}
              photographed a butterfly-shaped PCB with a brushed silver panel on
              one wing, plus two angular boards that fit together along a curve.
              The pale blue and black pieces continue one circular diagram
              across the gap between them.
            </p>
            <p>
              To try this layout in KiCad, draw the outer silhouette on
              Edge.Cuts and leave generous material around corners, mounting
              holes and narrow tabs. Use copper for the large metallic areas and
              silkscreen for small technical labels. Leave some of the solder
              mask plain so the fine details stay readable. SourCode's pale blue
              board reserves small peach and orange marks for accents.
            </p>
            <p>
              <a href="/reels/2139031914250195386">
                See SourCode's four photos
              </a>{" "}
              or{" "}
              <a href="/tools/pcb-art-studio">
                sketch a layered design in PCB Art Studio
              </a>
              . SourCode's post does not include downloadable design files or
              state a reuse license.
              {artist === "sourcode" ? (
                <>
                  {" "}
                  For wearable examples, read about{" "}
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
              Use color and copper like a graphic designer, with Vee
            </h3>
            <p>
              <a
                href={vee.creatorUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Vee (@bonecato)
              </a>{" "}
              shared seven images showing how a circuit board can carry a
              graphic identity. The muShenzhen badges reuse one ticket-shaped
              layout in blue, green, red and black, with a small notch on each
              side. Each badge has its own role and an NFC label near the
              bottom.
            </p>
            <p>
              The other images show different ways to draw with PCB layers. A
              cat is made from parallel gold-colored traces. The purple Eden Engine card, by{" "}
              <a href="https://x.com/greater_expanse/status/2139022885503037793" target="_blank" rel="noopener noreferrer">@greater_expanse</a>,
              pairs a dotted white eye with a gold starburst and looks brighter
              where light shines through it. A green ornamental
              board turns internal cutouts into part of the pattern.
            </p>
            <p>
              For a badge series, keep the outline, lanyard slot and type sizes
              the same, then change the solder mask color and label. Hold a thin
              sample board against a light to see how much its copper-free areas
              glow before committing to a design. Check cutouts and narrow
              bridges against your fabricator's limits.
            </p>
            <p>
              <a href="/reels/2138239930627448840">See Vee's seven images</a>.
              Vee quoted a post about Iterx AI's desktop PCB machine but wrote
              in a reply that these pieces were not made with it. We found no
              public design files or reuse license for this collection.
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
