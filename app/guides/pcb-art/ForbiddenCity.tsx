import { DemoCard } from "@/components/DemoCard";
import { demos } from "@/lib/demos";
import styles from "./pcb-art-guide.module.css";

const clips = ["2138862921472254200", "2138989442673373475"].flatMap(
  (id) => demos.filter((demo) => demo.postId === id && !demo.unavailable),
);

export function ForbiddenCity() {
  return (
    <section className={styles.example} aria-labelledby="forbidden-city">
      <meta name="referrer" content="same-origin" />
      <div>
        <h3 id="forbidden-city">How JL draws snow on the Forbidden City</h3>
        <p>
          JL's two KiCad designs show the Forbidden City in snow, drawn in
          white silkscreen, with the palace reflected in copper lines. The clips
          appear to be renders.
        </p>
        <p>
          Try this: mirror a building across the waterline, then slice the
          reflection into horizontal copper lines with uneven gaps.
        </p>
        <p>
          <a href="/tools/pcb-art-studio">Preview your layers in PCB Art Studio</a>.
        </p>
      </div>
      <div className={styles.clips}>
        {clips.map((demo) => <DemoCard key={demo.id} demo={demo} />)}
      </div>
    </section>
  );
}
