import { ShelfHeading } from "@/components/PageKit";
import { PlatformArt } from "./PlatformArt";
import { platforms } from "@/lib/platforms";
import { platformsFor } from "@/lib/membership";
import { projects } from "@/lib/catalog";
import { Arrow } from "./Arrow";
import styles from "./PlatformShelf.module.css";
const suggestions: Record<string, string> = {
  waveshare: "Touch panels and e-paper",
  "raspberry-pi": "Pico firmware and Linux cameras",
  "seeed-studio": "Compact sensors and keyboards",
  adafruit: "CircuitPython and LEDs",
  arduino: "UNO sketches and board cores",
  m5stack: "Handhelds and controllers",
  lilygo: "AMOLED screens and radios",
};
export function PlatformShelf() {
  return (
    <section className="shelf" aria-labelledby="platform-heading">
      <ShelfHeading
        id="platform-heading"
        href="/platforms"
        action="Compare boards"
      >
        Build by platform
      </ShelfHeading>
      <div className={styles.grid}>
        {platforms.map((p, i) => (
          <a key={p.slug} className={styles.item} href={"/platforms/" + p.slug}>
            <PlatformArt platform={p} index={i} />
            <div>
              <small>
                {projects.filter((x) => platformsFor(x).includes(p)).length}{" "}
                projects
              </small>
              <h3>{p.name}</h3>
              <p>{suggestions[p.slug]}</p>
            </div>
          </a>
        ))}
        <a className={styles.plan} href="/build-planner">
          <small>Build planner</small>
          <h3>
            Take a plan to the bench <Arrow />
          </h3>
          <p>Pick a board, check the wiring and save your test steps.</p>
        </a>
      </div>
    </section>
  );
}
