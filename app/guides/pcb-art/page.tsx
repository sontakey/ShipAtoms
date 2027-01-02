import { ForbiddenCity } from "./ForbiddenCity";
import { ShapedPcbArt } from "./ShapedPcbArt";
import { MorePcbArtExamples } from "./MorePcbArtExamples";
import { Article } from "@/components/Content";
import { pageInfo } from "@/lib";
import { guide } from "@/lib/pillars/content/pcb-art";
import { PCB_ART_GALLERY, PCB_ART_SUBPAGES } from "@/lib/pcbArtCluster";
import styles from "./pcb-art-guide.module.css";

export const metadata = pageInfo("/guides/pcb-art");

// These builds already have a full example section higher on the page.
const SHOWN_ABOVE = new Set(["sourcode-shaped", "bonecato-2027"]);

function afterNote(heading: string) {
  if (heading === "Should PCB art polygons connect to GND?") {
    return (
      <>
        <div className={styles.ctaStrip}>
          <div>
            <h3>Turn an image or SVG into Gerbers</h3>
            <p>Free, in your browser.</p>
          </div>
          <div className={styles.btnRow}>
            <a href="/tools/pcb-art" className={styles.primaryBtn}>Open PCB Art Converter</a>
            <a
              href="https://pcbway.com/g/UEB5kp"
              target="_blank"
              rel="sponsored nofollow noopener"
              data-purchase="manufacturer"
              data-merchant="pcbway.com"
              data-board="pcb-art"
              className={styles.secondaryBtn}
            >
              Order via PCBWay
            </a>
          </div>
        </div>
        <figure className={styles.diagramBox}>
          <svg viewBox="0 0 760 190" width="760" height="190" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Cross-section of the five-layer PCB art paint palette">
            <rect x="10" y="128" width="740" height="36" rx="4" fill="#d8c394" stroke="#8a774f" />
            <text x="24" y="151" fontSize="13" fontFamily="monospace" fill="#2b2416">FR-4 substrate</text>
            <rect x="20" y="102" width="130" height="24" rx="3" fill="#f4f5f0" stroke="#78857d" />
            <text x="30" y="118" fontSize="11" fontFamily="monospace" fill="#111">1. Silkscreen</text>
            <rect x="165" y="102" width="145" height="24" rx="3" fill="#d4af37" stroke="#8c6f16" />
            <text x="175" y="118" fontSize="11" fontFamily="monospace" fill="#1f1702">2. Exposed ENIG Gold</text>
            <rect x="325" y="102" width="150" height="24" rx="3" fill="#2c3138" stroke="#111" />
            <text x="335" y="118" fontSize="11" fontFamily="monospace" fill="#eef2f0">3. Copper under Mask</text>
            <rect x="490" y="102" width="120" height="24" rx="3" fill="#181a1d" stroke="#000" />
            <text x="500" y="118" fontSize="11" fontFamily="monospace" fill="#eef2f0">4. Matte Mask</text>
            <rect x="625" y="102" width="115" height="24" rx="3" fill="#ffcf6e" stroke="#b37a10" />
            <text x="633" y="118" fontSize="11" fontFamily="monospace" fill="#2b1b00">5. Backlit FR-4</text>
            <text x="20" y="34" fontSize="15" fontWeight="700" fontFamily="sans-serif" fill="#12291d">Five PCB art tones</text>
                      </svg>
          <figcaption>Five finishes, one standard board.</figcaption>
        </figure>
        <ForbiddenCity />
        <ShapedPcbArt />
        <MorePcbArtExamples />
      </>
    );
  }

  if (heading === "Conference badges") {
    return (
      <section aria-labelledby="cluster-guides">
        <h3 id="cluster-guides">Explore PCB art by format</h3>
        <p>Remix a ShipAtoms original in the <a href="/pcb-art/marketplace">PCB Art Marketplace</a>.</p>
        <div className={styles.subpageGrid}>
          {PCB_ART_SUBPAGES.map((sp) => (
            <a key={sp.slug} href={sp.href} className={styles.subpageCard}>
              <h4>{sp.title}</h4>
            </a>
          ))}
        </div>
      </section>
    );
  }

  if (heading === "First-build mistakes") {
    return (
      <>
        <section aria-labelledby="x-gallery">
          <h3 id="x-gallery">PCB art gallery from X</h3>
          <div className={styles.galleryGrid}>
            {PCB_ART_GALLERY.filter((item) => !SHOWN_ABOVE.has(item.id)).map((item) => (
              <article key={item.id} className={styles.galleryCard}>
                <div className={styles.galleryMeta}>{item.date}</div>
                <h4>{item.title}</h4>
                <p>By {item.creator} ({item.handle})</p>
                <p>{item.summary}</p>
                <div className={styles.galleryLinks}>
                  <a href={item.xUrl} target="_blank" rel="noopener noreferrer">View post on X</a>
                  {item.reelsUrl && <a href={item.reelsUrl}>{item.id === "bonecato-2027" || item.id === "sourcode-shaped" ? "View photos on Reels" : "Watch clip on Reels"}</a>}
                </div>
              </article>
            ))}
          </div>
        </section>
        <p className={styles.disclosure}>
          Affiliate disclosure: PCBWay links may earn ShipAtoms a referral credit. Prices are 2026-2027 quotes.
        </p>
        <aside className={styles.sponsorBar}>
          <div>
            <h3>Sponsor this guide</h3>
            <p>Placements start at $49/month.</p>
          </div>
          <a href="/advertise" className={styles.secondaryBtn}>View sponsorship rates</a>
        </aside>
      </>
    );
  }
  return null;
}

export default function Page() {
  return <Article r={guide} afterNote={afterNote} />;
}
