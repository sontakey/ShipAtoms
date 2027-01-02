import { DemoCard } from "@/components/DemoCard";
import { demos } from "@/lib/demos";
import styles from "./pcb-art-guide.module.css";

export function MorePcbArtExamples({ only }: { only?: "eden" | "china" }) {
  const eden = demos.find((d) => d.postId === "2139022885503037793" && !d.unavailable);
  const china = demos.find((d) => d.postId === "2139004024750031256" && !d.unavailable);
  return (
    <>
      {only !== "china" && eden && (
        <section className={styles.example} aria-labelledby="eden-engine-pcb-art">
          <div>
            <h3 id="eden-engine-pcb-art">Design both sides of a PCB card: Eden Engine</h3>
            <p>
              <a href={eden.creatorUrl} target="_blank" rel="noopener noreferrer">@greater_expanse</a>{" "}
              calls this purple card e.d.e.n engine and dates it to 2021. The front
              combines a dotted white eye, vertical lettering, a column of lit LEDs
              and a gold-colored starburst connected by fine lines. Against bright
              light, the purple board varies from deep violet to translucent magenta.
            </p>
            <p>
              The back puts a dense grid of components beside a bundle of parallel
              traces, with a short message printed in white. If you design a PCB
              card, plan the front and back together. Move bulky components to the
              reverse when the front needs open space for artwork, and check that
              copper on either side does not block light through details you want
              to keep translucent.
            </p>
            <p>
              <a href="/reels/2139022885503037793">See both sides of Eden Engine</a>.
              The post does not include downloadable design files or state a reuse license.
              {only ? <> See also <a href="/guides/pcb-art/wall-art#vee-china-pcb-art">PCB art collected by Vee</a>.</> : null}
            </p>
          </div>
          <div className={styles.clips}><DemoCard demo={eden} /></div>
        </section>
      )}
      {only !== "eden" && china && (
        <section className={styles.example} aria-labelledby="vee-china-pcb-art">
          <div>
            <h3 id="vee-china-pcb-art">PCB art as illustration and jewelry, collected by Vee</h3>
            <p>
              In another post,{" "}
              <a href={china.creatorUrl} target="_blank" rel="noopener noreferrer">Vee (@bonecato)</a>{" "}
              shared artwork by designers on Xiaohongshu: an anatomical heart
              keychain with silver-colored panels, black cards shaped like memory
              modules, a purple character illustration and butterfly-shaped boards.
              Vee is the curator of this collection.
            </p>
            <p>
              In{" "}
              <a href="https://x.com/bonecato/status/2139004540460687737" target="_blank" rel="noopener noreferrer">Vee's credit list</a>,
              the artists are SPARKLEZ闪点, hed zens, 显生宙便乘鼠,{" "}
              <a href="https://x.com/SourCode2026" target="_blank" rel="noopener noreferrer">SourCode (@SourCode2026)</a>,
              W、 and 榛名棲姬.
            </p>
            <p>
              Notice how the purple illustration uses several shades of the same
              solder mask. In your own design, compare copper left under the mask,
              bare mask with no copper beneath it and open areas that expose
              plated copper. Add white or black printed artwork only after the main
              shapes read clearly from a distance. To make a keychain, leave enough
              board material around the hole for the ring.
            </p>
            <p>
              <a href="/reels/2139004024750031256">See Vee's four images</a>.
              Vee said only that they were considering publishing a tool for making
              such art. We found no reuse license for these works.
              {only ? <> See also <a href="/guides/pcb-art/business-cards#eden-engine-pcb-art">Eden Engine, a double-sided PCB card</a>.</> : null}
            </p>
          </div>
          <div className={styles.clips}><DemoCard demo={china} /></div>
        </section>
      )}
    </>
  );
}
