import { ForbiddenCity } from "../ForbiddenCity";
import { ShapedPcbArt } from "../ShapedPcbArt";
import { MorePcbArtExamples } from "../MorePcbArtExamples";
import { notFound } from "next/navigation";
import { Breadcrumb, PageHero, SectionNav } from "@/components/PageKit";
import { PillarBacklink } from "@/components/PillarBacklink";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { PCB_ART_GALLERY, PCB_ART_SUBPAGES, PCB_ART_SUBPAGE_MAP } from "@/lib/pcbArtCluster";
import styles from "../pcb-art-guide.module.css";

type Props = { params: Promise<{ topic: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PCB_ART_SUBPAGES.map((s) => ({ topic: s.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { topic } = await params;
  const spec = PCB_ART_SUBPAGE_MAP.get(topic as (typeof PCB_ART_SUBPAGES)[number]["slug"]);
  if (!spec) return {};
  return pageInfo(spec.href);
}

export default async function Page({ params }: Props) {
  const { topic } = await params;
  const spec = PCB_ART_SUBPAGE_MAP.get(topic as (typeof PCB_ART_SUBPAGES)[number]["slug"]);
  if (!spec) notFound();

  const gallery = PCB_ART_GALLERY.filter((g) => spec.featuredGalleryIds.includes(g.id));
  const siblings = PCB_ART_SUBPAGES.filter((s) => s.slug !== spec.slug);

  const schemaObjects: Record<string, unknown>[] = [
    {
      "@type": "Article",
      headline: spec.title,
      description: spec.description,
      datePublished: "2027-01-01",
      dateModified: spec.checkedOn,
    },
    {
      "@type": "FAQPage",
      mainEntity: spec.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  if (spec.howToSteps?.length) {
    schemaObjects.push({
      "@type": "HowTo",
      name: spec.title,
      step: spec.howToSteps.map((st, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: st.name,
        text: st.text,
      })),
    });
  }

  return (
    <article className={`wrap ${styles.page}`}>
      <Schema path={spec.href} objects={schemaObjects} />
      <Breadcrumb>Guides / PCB art / {spec.slug.replaceAll("-", " ")}</Breadcrumb>
      <PageHero art="layers" summary={spec.answer}>
        {spec.title}
      </PageHero>
      <SectionNav label="PCB art guides">
        <a href="/guides/pcb-art">PCB art overview</a>
        <a href="/tools/pcb-art">Free converter tool</a>
        {siblings.map((s) => (
          <a key={s.slug} href={s.href}>{s.slug.replaceAll("-", " ")}</a>
        ))}
      </SectionNav>

      <PillarBacklink path={spec.href} />
      <dl className={styles.factsGrid}>
        {spec.keyFacts.map(([k, v]) => (
          <div key={k} className={styles.factCard}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.ctaStrip}>
        <div>
          <h2>Build and export your Gerbers in the browser</h2>
          <p>Free client-side RS-274X Gerber ZIP generator with realistic ENIG gold and backlit FR-4 preview.</p>
        </div>
        <div className={styles.btnRow}>
          <a href={spec.toolCtaHref} className={styles.primaryBtn}>{spec.toolCtaLabel}</a>
          <a
            href="https://pcbway.com/g/UEB5kp"
            target="_blank"
            rel="sponsored nofollow noopener" data-purchase="manufacturer" data-merchant="pcbway.com" data-board="pcb-art"
            className={styles.secondaryBtn}
          >
            Order via PCBWay
          </a>
        </div>
      </div>

      {spec.slug === "wall-art" && (
        <>
          <ForbiddenCity />
          <ShapedPcbArt artist="sourcode" />
        </>
      )}
      {spec.slug === "badges" && <ShapedPcbArt artist="vee" />}
      {spec.slug === "business-cards" && <MorePcbArtExamples only="eden" />}
      {spec.slug === "wall-art" && <MorePcbArtExamples only="china" />}

      {spec.sections.map((sec) => (
        <section key={sec.heading} className={styles.proseSection}>
          <h2>{sec.heading}</h2>
          {sec.body.map((p, idx) => <p key={idx}>{p}</p>)}
          {sec.bullets && (
            <ul>
              {sec.bullets.map((b, idx) => <li key={idx}>{b}</li>)}
            </ul>
          )}
        </section>
      ))}

      {gallery.length > 0 && (
        <section aria-labelledby="examples-heading">
          <h2 id="examples-heading">Credited real-world examples</h2>
          <div className={styles.galleryGrid}>
            {gallery.map((item) => (
              <article key={item.id} className={styles.galleryCard}>
                <div className={styles.galleryMeta}>{item.date} · {item.metrics}</div>
                <h3>{item.title}</h3>
                <p><strong>Creator:</strong> {item.creator} ({item.handle})</p>
                <p>{item.summary}</p>
                <div className={styles.galleryLinks}>
                  <a href={item.xUrl} target="_blank" rel="noopener noreferrer">View post on X</a>
                  {item.reelsUrl && <a href={item.reelsUrl}>Watch clip on Reels</a>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="faq-heading">
        <h2 id="faq-heading">Frequently asked questions</h2>
        <div className={styles.faqList}>
          {spec.faqs.map((f) => (
            <div key={f.q} className={styles.faqItem}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="more-pcb-art">
        <h2 id="more-pcb-art">More in the PCB art series</h2>
        <div className={styles.subpageGrid}>
          <a href="/guides/pcb-art" className={styles.subpageCard}>
            <h3>PCB Art Complete Guide</h3>
            <p>The 5-layer paint palette, fab costs, common mistakes and full credited X gallery.</p>
          </a>
          {siblings.map((s) => (
            <a key={s.slug} href={s.href} className={styles.subpageCard}>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </a>
          ))}
        </div>
      </section>

      <p className={styles.disclosure}>
        Affiliate disclosure: Outbound PCBWay links carry rel=&quot;sponsored nofollow&quot; and may earn ShipAtoms a referral credit at no extra cost to you.
      </p>

      <aside className={styles.sponsorBar}>
        <div>
          <h2>Sponsor this guide</h2>
          <p>Reach makers designing PCB art and ordering small-batch boards. Founding placements start at $49/month.</p>
        </div>
        <a href="/advertise" className={styles.secondaryBtn}>View sponsorship rates</a>
      </aside>
    </article>
  );
}
