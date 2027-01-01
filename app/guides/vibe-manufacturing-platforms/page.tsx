import { MerchantLink } from "@/components/MerchantLink";
import { Photo } from "@/components/Photo";
import { Article } from "@/components/Content";
import styles from "@/components/Pillar.module.css";
import tracker from "@/data/vibe-platforms.json";
import { pageInfo } from "@/lib";
import { categories, guide } from "@/lib/pillars/content/vibe-manufacturing-platforms";

export function generateMetadata() {
  return pageInfo("/guides/" + guide.slug);
}

function platformList(heading: string) {
  const category = categories.find(item => item.title === heading);
  if (!category) return null;
  return tracker.platforms.filter(p => p.category === category.id).map(p => (
    <section className={styles.platform} key={p.slug} id={p.slug}>
      <h3><a href={p.slug === "iterxai" ? "/software/iterxai" : p.docs_url || p.website || p.repo_url || undefined}>{p.name}</a></h3>
      <span className={styles.badge}>{p.maturity.replaceAll("-", " ")}</span>
      <small>{p.model} · {p.license}</small>
      <p>{p.what_it_does}</p>
      {p.slug === "ceda-studio" && (
        <figure>
          <a href="/software/ceda-studio">
            <Photo src="/card-media/ceda-studio.webp" alt="CEDA Studio board editor with schematic and 3D views" />
          </a>
          <figcaption>
            Editor screenshot by <a href={p.website || undefined}>{p.name}</a>
            {" · "}<a href="/software/ceda-studio">Try a KiCad file round trip</a>
          </figcaption>
        </figure>
      )}
      <small>
        <MerchantLink href={p.repo_url || p.website || undefined} name={p.name} placement="comparison_table">{p.latest_release}</MerchantLink>
        {" · "}{p.release_date || "Release date unavailable"}
        {" · "}{p.stars == null ? "Stars unavailable" : p.stars.toLocaleString("en-US") + " stars"}
      </small>
      <p><strong>Verdict</strong> {p.verdict}</p>
    </section>
  ));
}

export default function Page() {
  const date = new Date(tracker.updated_at).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
  return <Article r={guide} afterNote={platformList}
    badge={<time className={styles.badge} dateTime={tracker.updated_at}>Last updated: {date}</time>} />;
}
