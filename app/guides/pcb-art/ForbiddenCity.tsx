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
          JL's two KiCad designs draw the Forbidden City's snow in white
          silkscreen and its reflection in copper lines. JL says
          the first clip is a Blender render.
        </p>
        <p>
          Try this: mirror a building across the waterline and slice the
          reflection into copper lines.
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
