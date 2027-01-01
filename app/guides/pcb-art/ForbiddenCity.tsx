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
          Look at the roofs first. In <em>First Snow in the Forbidden City</em>,
          a thin line of white silkscreen picks out each eave. On the 99 × 99 mm
          <em> Hall of Supreme Harmony</em>, broad patches of the same ink make
          the snow look deep. Treat silkscreen like paint. A few dots in the
          sky suggest flakes still falling.
        </p>
        <p>
          Now follow the copper traces. In the moat, the palace turns upside
          down and dissolves into ripples. To draw that effect, mirror a
          building across the waterline, slice the reflection into horizontal
          lines and leave gaps of different lengths. Bend a few lines toward
          the bottom edge to turn them into traces.
        </p>
        <p>
          In the second design, the courtyard lines converge toward the hall.
          They give the flat board depth and draw your eye past the tiny dragon
          on the central path.
        </p>
        <h4>Try it with your own drawing</h4>
        <p>
          <a href="/tools/pcb-art-studio">Preview your layers in PCB Art Studio</a>.
          In KiCad, draw the lines on front copper, open the solder mask where
          you want metal to show and put snow on the front silkscreen. Run a
          design rule check (DRC) against your fabricator’s limits. Export the
          Gerbers and inspect the layers together for clipped snow or lost lines.
        </p>
        <p>
          JL identifies the first clip as a Blender render and reports a clean
          DRC for that design. The second also appears to be a render. JL says
          both KiCad projects have Gerbers ready for fabrication. We found no
          public files, license or confirmation that either board was made.
        </p>
      </div>
      <div className={styles.clips}>
        {clips.map((demo) => <DemoCard key={demo.id} demo={demo} />)}
      </div>
    </section>
  );
}
