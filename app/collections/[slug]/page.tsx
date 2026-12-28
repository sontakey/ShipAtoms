import { faqSchema } from "@/components/BuildReference";
import { StackChan, stackQuestions } from "../StackChan";
import { DemoStrip } from "@/components/DemoStrip";
import { CollectionHighlights } from "@/components/CollectionHighlights";
import { CategoryTrendingStrip } from "@/components/CategoryTrendingStrip";
import { directory, licenses, overview } from "@/lib/voiceDirectory";
import artwork from "../collection-art.module.css";
import { collectionArt } from "../art";
import AiCategoryCollection from "@/components/AiCategoryCollection";
import { projectLabel } from "@/lib/catalog";
import aiProjects from "@/data/ai-categories.json";
import { aiCategories } from "@/lib/ai-categories";
import styles from "../wearables.module.css";
import voices from "@/data/voice.json";
import { cardMedia } from "@/lib/cardMedia";
import Voice from "../Voice";
import Wearables from "../Wearables";
import { LearningCTA } from "@/components/LibraryKit";
import { PageHero, Breadcrumb } from "@/components/PageKit";
import { Family } from "@/app/microduck/Play";
import "@/app/microduck/duck.css";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { Groups } from "@/components/Connections";
import Explorer from "@/app/catalog/Explorer";
import { items, labels } from "@/lib/unified";
import { hubs, match, query } from "@/lib/filters";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return hubs.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  return pageInfo("/collections/" + (await params).slug);
}
export default async function Collection({ params }: Props) {
  const { slug } = await params,
    h = hubs.find((x) => x.slug === slug)!;
  const reference = ["microduck", "stackchan", "cardputer", "esp32-s3"].includes(slug)
    ? cardMedia("/collections/" + slug) : undefined;
  const category = aiCategories.find(c => c.slug === slug);
  if (category) return <>
    <Schema path={"/collections/" + slug} objects={slug === "open-biosignal-ai" ? [{
      "@type": "CollectionPage", name: h.name, description: h.summary,
      mainEntity: { "@type": "ItemList", itemListElement: aiProjects[slug].map((p, i) => ({
        "@type": "ListItem", position: i + 1, name: p.name, url: "https://github.com/" + p.repo,
      })) },
    }] : []} />
    <div className={"wrap unified illustrated " + artwork.category} data-category={slug}>
      <Breadcrumb parent={["/collections", "All collections"]}>{h.name}</Breadcrumb>
      <PageHero art={collectionArt(category.slug)} summary={h.summary}>
        {slug === "ai-smart-home" ? <>AI Home Automation &amp; Local <span className={artwork.keep}>Smart-Home</span> Hardware</> :
          slug === "ai-drones-rovers" ? <><span className={artwork.keep}>Open-Source</span> AI Drones &amp; Autonomous Rovers</> : h.name}
      </PageHero>
      <CollectionHighlights>
        <CategoryTrendingStrip group={slug} />
        <DemoStrip category={slug} />
      </CollectionHighlights>
      <AiCategoryCollection current={slug} firstBuild={category.firstBuild} steps={category.steps} rows={aiProjects[category.slug].map((row) => ({ ...row, repoLabel: projectLabel(row.repo) }))} related={category.related} />
    </div>
  </>;
  const rows = items.filter((x) => match(x, h.filter));
  if (slug === "x-hardware-discoveries") return <>
    <Schema path={"/collections/" + slug} />
    <Explorer trends={
      <>
        <CollectionHighlights>
          <CategoryTrendingStrip group={slug} />
          <DemoStrip category={slug} />
        </CollectionHighlights>
      </>
    } items={rows} labels={labels} collection={h} />
    <details className="wrap unified">
      <summary>Complete index by type ({rows.length})</summary>
      <Groups rows={rows} />
    </details>
  </>;
  return (
    <>
      <Schema path={"/collections/" + slug} objects={slug === "stackchan" ? [
        { "@type": "CollectionPage", name: h.name, dateModified: "2026-12-28" },
        faqSchema(stackQuestions),
      ] : []} />
      <div className={slug === "open-wearables" ? "wrap unified illustrated " + styles.wear : slug === "voice-assistants" ? "wrap unified illustrated" : "wrap unified"}>
        <Breadcrumb parent={["/collections", "All collections"]}>
          {h.name}
        </Breadcrumb>
        <PageHero
          image={reference}
          art={
            slug === "voice-assistants" ? "featured-hero" : slug === "open-wearables" ? "featured-robots" : slug === "microduck"
              ? "featured-collections"
              : slug === "stackchan"
                ? "featured-projects"
                : "collections"
          }
          summary={h.summary}
        >
          {slug === "stackchan" ? "StackChan projects for M5Stack" : h.name}
        </PageHero>
        <CollectionHighlights>
          <CategoryTrendingStrip group={slug} />
          <DemoStrip category={slug} />
        </CollectionHighlights>
        {slug === "voice-assistants" ? (
          <>
            <Voice licenses={licenses} initial={directory.slice(0, 18)} overview={overview} total={directory.length} />
            <details className="blockpad">
              <summary>Complete voice project index ({voices.length})</summary>
              <ul>
                {voices.map(v => <li key={v.href}><a href={v.href}>{v.repo}</a> · {v.group}</li>)}
              </ul>
            </details>
          </>
        ) : slug === "open-wearables" ? (
          <Wearables />
        ) : (
          <>
            <Explorer embedded items={rows} labels={labels} collection={h}/>
            {slug === "stackchan" && (
              <>
                <StackChan />
                <a href="/build-packs?q=stack">Compare StackChan build packs</a>
              </>
            )}
            <LearningCTA
              art="featured-hero"
              href={"/catalog?" + query(h.filter)}
              title={"Explore all " + rows.length + " in the catalog"}
            >
              {h.guide}
            </LearningCTA>
            {slug === "microduck" && (
              <a href="/microduck">Play with Microduck in 3D</a>
            )}
            {slug === "microduck" && (
              <div className="mdHub">
                <Family />
              </div>
            )}
            <details><summary>Complete index by type ({rows.length})</summary><Groups rows={rows} /></details>
          </>
        )}
      </div>
    </>
  );
}
