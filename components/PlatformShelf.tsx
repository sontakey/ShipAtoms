import { Scene } from "./Scene";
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
      <div className="shelftop">
        <h2 id="platform-heading">Build by platform</h2>
        <a href="/platforms">
          Compare boards <Arrow />
        </a>
      </div>
      <div className={styles.grid}>
        {platforms.map((p) => (
          <a key={p.slug} className={styles.item} href={"/platforms/" + p.slug}>
            <Scene variant="frame" art="platforms">
              <img
                width="600"
                height="320"
                loading="lazy"
                src={"/platforms/" + p.slug + ".svg"}
                alt=""
              />
            </Scene>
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
