import { demos } from "@/lib/demos";
import { DemoCard } from "./DemoCard";
import { Arrow } from "./Arrow";
import s from "./Demos.module.css";
import f from "./FeaturedBuild.module.css";

export const featuredBuildDemo = "x-2138326348309446889";

export function FeaturedBuild() {
  const demo = demos.find((d) => d.id === featuredBuildDemo && !d.unavailable);
  return (
    <section className={f.feature} aria-labelledby="featured-build-title">
      <div className={f.copy}>
        <span className={f.kicker}>Featured build</span>
        <h2 id="featured-build-title">
          ESP32 iPhone Agent: let an AI control a real iPhone
        </h2>
        <p>
          Manina AI pairs a stock iPhone with a Seeed Studio XIAO ESP32S3 of
          about $7. The board sees the screen through AirPlay mirroring and
          taps, swipes and types as a USB or Bluetooth mouse and keyboard, so
          Claude Code, Codex or the phone app can operate the iPhone with no
          jailbreak and no Mac.
        </p>
        <ul className={f.facts}>
          <li>
            <span>Board</span> XIAO ESP32S3
          </li>
          <li>
            <span>Phone</span> iOS 16.4+
          </li>
          <li>
            <span>License</span> MIT
          </li>
        </ul>
        <div className={f.actions}>
          <a className={f.primary} href="/guides/esp32-iphone-agent">
            Read the build guide <Arrow />
          </a>
          <a href="/projects/onehumanbeing--esp32-iphone-agent">
            Project page <Arrow />
          </a>
        </div>
      </div>
      {demo && (
        <div className={f.media}>
          {/* X rejects cross-site referrers on MP4 requests. */}
          <meta name="referrer" content="same-origin" />
          <div className={s.strip + " " + f.strip}>
            <div className={s.grid}>
              <DemoCard demo={demo} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
