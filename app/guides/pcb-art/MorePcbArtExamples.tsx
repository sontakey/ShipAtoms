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
            <h3 id="eden-engine-pcb-art">Eden Engine: design both sides of a card</h3>
            <p>
              <a href={eden.creatorUrl} target="_blank" rel="noopener noreferrer">@greater_expanse</a>{" "}
              made e.d.e.n engine, a purple PCB card from 2021 with art on the
              front and components on the back.
            </p>
            <p>
              Try this: plan both sides together, and move bulky parts to the
              back so the front has room for art.
            </p>
            <p>
              <a href="/reels/2139022885503037793">See both sides of Eden Engine</a>.
              {only ? <> See also <a href="/guides/pcb-art/wall-art#vee-china-pcb-art">PCB art collected by Vee</a>.</> : null}
            </p>
          </div>
          <div className={styles.clips}><DemoCard demo={eden} /></div>
        </section>
      )}
      {only !== "eden" && china && (
        <section className={styles.example} aria-labelledby="vee-china-pcb-art">
          <div>
            <h3 id="vee-china-pcb-art">Vee's roundup: PCB illustration and jewelry</h3>
            <p>
              <a href={china.creatorUrl} target="_blank" rel="noopener noreferrer">Vee (@bonecato)</a>{" "}
              collected PCB art by designers on Xiaohongshu, such as a heart
              keychain and cards shaped like memory modules.{" "}
              <a href="https://x.com/bonecato/status/2139004540460687737" target="_blank" rel="noopener noreferrer">Vee's credit list</a>{" "}
              names SPARKLEZ闪点, hed zens, 显生宙便乘鼠,{" "}
              <a href="https://x.com/SourCode2026" target="_blank" rel="noopener noreferrer">SourCode (@SourCode2026)</a>,
              W、 and 榛名棲姬.
            </p>
            <p>
              Try this: for a keychain, leave plenty of board around the ring
              hole.
            </p>
            <p>
              <a href="/reels/2139004024750031256">See Vee's four images</a>.
              {only ? <> See also <a href="/guides/pcb-art/business-cards#eden-engine-pcb-art">Eden Engine, a double-sided PCB card</a>.</> : null}
            </p>
          </div>
          <div className={styles.clips}><DemoCard demo={china} /></div>
        </section>
      )}
    </>
  );
}
