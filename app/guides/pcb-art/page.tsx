import { ForbiddenCity } from "./ForbiddenCity";
import { ShapedPcbArt } from "./ShapedPcbArt";
import { MorePcbArtExamples } from "./MorePcbArtExamples";
import { Article } from "@/components/Content";
import { pageInfo } from "@/lib";
import { guide } from "@/lib/pillars/content/pcb-art";
import { PCB_ART_GALLERY, PCB_ART_SUBPAGES } from "@/lib/pcbArtCluster";
import styles from "./pcb-art-guide.module.css";

export const metadata = pageInfo("/guides/pcb-art");

function afterNote(heading: string) {
  if (heading === "Are PCB art shapes just polygons, and should they connect to GND?") {
    return (
      <>
        <div className={styles.ctaStrip}>
          <div>
            <h3>Turn any image or SVG into fab-ready Gerbers</h3>
            <p>Free, 100% in-browser converter with 5-tone layer mapping, backlit FR-4 preview and business card builder.</p>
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
            <text x="24" y="151" fontSize="13" fontFamily="monospace" fill="#2b2416">FR-4 Fiberglass Substrate (0.8 mm backlit / 1.6 mm rigid)</text>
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
            <text x="20" y="34" fontSize="15" fontWeight="700" fontFamily="sans-serif" fill="#12291d">The Five-Layer PCB Art Paint Palette (2-Layer FR-4 Stackup)</text>
            <text x="20" y="56" fontSize="12" fontFamily="sans-serif" fill="#4b5d53">Every visual tone comes from combining F.Cu, F.Mask / B.Mask openings and F.Silkscreen.</text>
          </svg>
          <figcaption>Standard two-layer FR-4 gives you five distinct optical finishes without custom inks or extra fabrication steps.</figcaption>
        </figure>
        <ForbiddenCity />
        <ShapedPcbArt />
        <MorePcbArtExamples />
      </>
    );
  }

  if (heading === "Electronic conference badges (badge life)") {
    return (
      <section aria-labelledby="cluster-guides">
        <h3 id="cluster-guides">Explore PCB art by format</h3>
        <div className={styles.subpageGrid}>
          {PCB_ART_SUBPAGES.map((sp) => (
            <a key={sp.slug} href={sp.href} className={styles.subpageCard}>
              <h4>{sp.title}</h4>
              <p>{sp.description}</p>
            </a>
          ))}
        </div>
      </section>
    );
  }

  if (heading === "Common first-build mistakes to avoid") {
    return (
      <>
        <section aria-labelledby="x-gallery">
          <h3 id="x-gallery">Credited PCB art gallery (real builds from X)</h3>
          <p>Every project below links directly to the creator&apos;s original post on X (and to ShipAtoms Reels where a native build video exists).</p>
          <div className={styles.galleryGrid}>
            {PCB_ART_GALLERY.map((item) => (
              <article key={item.id} className={styles.galleryCard}>
                <div className={styles.galleryMeta}>{item.date} · {item.metrics}</div>
                <h4>{item.title}</h4>
                <p><strong>Creator:</strong> {item.creator} ({item.handle})</p>
                <p>{item.summary}</p>
                <p><strong>Technique:</strong> {item.technique}</p>
                <div className={styles.galleryLinks}>
                  <a href={item.xUrl} target="_blank" rel="noopener noreferrer">View post on X</a>
                  {item.reelsUrl && <a href={item.reelsUrl}>{item.id === "bonecato-2027" || item.id === "sourcode-shaped" ? "View photos on Reels" : "Watch clip on Reels"}</a>}
                </div>
              </article>
            ))}
          </div>
        </section>
        <p className={styles.disclosure}>
          Affiliate disclosure: Outbound PCBWay ordering links carry rel=&quot;sponsored nofollow&quot; and may earn ShipAtoms a referral credit at no cost to you. All fab prices cited above are dated 2026-2027 reference figures; verify live cart totals before ordering.
        </p>
        <aside className={styles.sponsorBar}>
          <div>
            <h3>Sponsor this guide</h3>
            <p>Reach makers designing PCB art, business cards and conference badges. Founding placements start at $49/month.</p>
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
