import { FeaturedSlot } from "@/components/FeaturedSlot";
import AiHardware from "../AiHardware";
import { ReadingLayout } from "@/components/ReadingKit";
import { ActionLink } from "@/components/ShellKit";
import { faqSchema } from "@/components/BuildReference";
import { StackChan, stackQuestions } from "../StackChan";
import { CollectionHighlights } from "@/components/CollectionHighlights";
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
  if (slug === "ai-hardware") return <AiHardware {...h} />;
  const reference = [
    "microduck",
    "stackchan",
    "cardputer",
    "esp32-s3",
  ].includes(slug)
    ? cardMedia("/collections/" + slug)
    : undefined;
  const category = aiCategories.find((c) => c.slug === slug);
  if (category)
    return (
      <>
        <Schema path={"/collections/" + slug} />
        <div
          className={"wrap unified illustrated " + artwork.category}
          data-category={slug}
        >
          <Breadcrumb parent={["/collections", "All collections"]}>
            {h.name}
          </Breadcrumb>
          <PageHero
            detail
            art={collectionArt(category.slug)}
            summary={h.summary}
          >
            {slug === "ai-smart-home" ? (
              <>
                AI Home Automation &amp; Local{" "}
                <span className={artwork.keep}>Smart-Home</span> Hardware
              </>
            ) : slug === "ai-drones-rovers" ? (
              <>
                <span className={artwork.keep}>Open-Source</span> AI Drones
                &amp; Autonomous Rovers
              </>
            ) : (
              h.name
            )}
          </PageHero>
          <ReadingLayout
            browse
            items={[
              ["collection-guide", "Guide and filters"],
              ["projects", "Projects"],
            ]}
          >
            <CollectionHighlights group={slug} category={slug} />
            <div id="collection-guide">
              {(slug === "ai-hardware-design" || slug === "ai-3d-printing") && (
                <p>Before modeling a replacement part, <a href="/software/josssphzhou--unbolt">inspect an exploded assembly with Unbolt</a> and check which surfaces come from manufacturer CAD.</p>
              )}
              <AiCategoryCollection
                current={slug}
                firstBuild={category.firstBuild}
                steps={category.steps}
                rows={aiProjects[category.slug].map((row) => ({
                  ...row,
                  repoLabel: projectLabel(row.repo),
                }))}
                related={category.related}
              />
            </div>
            <FeaturedSlot path={"/collections/" + slug} />
          </ReadingLayout>
        </div>
      </>
    );
  const rows = items.filter((x) => match(x, h.filter));
  if (slug === "x-hardware-discoveries")
    return (
      <>
        <Schema path={"/collections/" + slug} />
        <div className="wrap unified">
          <Breadcrumb parent={["/collections", "Collections"]}>
            {h.name}
          </Breadcrumb>
          <PageHero detail art="featured-collections" summary={h.summary}>
            {h.name}
          </PageHero>
          <ReadingLayout
            browse
            items={[
              ["library", "Browse collection"],
              ["index-by-type", "Index by type"],
            ]}
          >
            <div id="library">
              <Explorer
                embedded
                trends={<CollectionHighlights group={slug} category={slug} />}
                items={rows.slice(0,9)} total={rows.length}
                labels={labels}
                collection={h}
              />
            </div>
            <details id="index-by-type">
              <summary>Complete index by type ({rows.length})</summary>
              <Groups rows={rows} />
            </details>
            <FeaturedSlot path={"/collections/" + slug} />
          </ReadingLayout>
        </div>
      </>
    );
  return (
    <>
      <Schema
        path={"/collections/" + slug}
        objects={
          slug === "stackchan"
            ? [
                {
                  "@type": "CollectionPage",
                  name: h.name,
                  dateModified: "2026-12-28",
                },
                faqSchema(stackQuestions),
              ]
            : []
        }
      />
      <div
        className={
          slug === "open-wearables"
            ? "wrap unified illustrated " + styles.wear
            : slug === "voice-assistants"
              ? "wrap unified illustrated"
              : "wrap unified"
        }
      >
        <Breadcrumb parent={["/collections", "All collections"]}>
          {h.name}
        </Breadcrumb>
        <PageHero
          detail
          image={reference}
          caption={reference && "Official hardware reference"}
          details={
            slug === "esp32-s3" ? (
              <ActionLink href="/flash/collections/app-pixels">App Pixels for Waveshare AMOLED 1.8</ActionLink>
            ) : slug === "stackchan" && (
              <div className="lead-actions">
                <ActionLink primary href="#build-comparison">
                  Compare projects
                </ActionLink>
                <ActionLink href="/lessons/stackchan">Face editor</ActionLink>
              </div>
            )
          }
          art={
            slug === "voice-assistants"
              ? "featured-hero"
              : slug === "open-wearables"
                ? "featured-robots"
                : slug === "microduck"
                  ? "featured-collections"
                  : slug === "stackchan"
                    ? "featured-projects"
                    : "collections"
          }
          summary={h.summary}
        >
          {slug === "stackchan" ? "StackChan projects for M5Stack" : h.name}
        </PageHero>
        <ReadingLayout
          browse
          items={
            slug === "voice-assistants"
              ? [
                  ["compare", "Compare projects"],
                  ["learn", "First voice build"],
                  ["prompts", "Prompts"],
                ]
              : slug === "open-wearables"
                ? [
                    ["designs", "Designs"],
                    ["learn", "Build path"],
                    ["senswear", "SensWear"],
                  ]
                : [
                    ...(slug === "stackchan"
                      ? [["build-comparison", "Compare projects"]]
                      : []),
                    ["library", "Browse collection"],
                    ["collection-links", "Further resources"],
                  ]
          }
        >
          <CollectionHighlights group={slug} category={slug} />
          {slug === "voice-assistants" ? (
            <>
              <Voice
                licenses={licenses}
                initial={directory.slice(0, 18)}
                overview={overview}
                total={directory.length}
              />
              <details className="blockpad">
                <summary>
                  Complete voice project index ({voices.length})
                </summary>
                <ul>
                  {voices.map((v) => (
                    <li key={v.href}>
                      <a href={v.href}>{v.repo}</a> · {v.group}
                    </li>
                  ))}
                </ul>
              </details>
            </>
          ) : slug === "open-wearables" ? (
            <Wearables />
          ) : (
            <>
              {slug === "stackchan" && (
                <>
                  <StackChan />
                  <a href="/build-packs?q=stack">
                    Compare StackChan build packs
                  </a>
                </>
              )}
              <div id="library">
                <Explorer
                  embedded
                  items={rows.slice(0,9)} total={rows.length}
                  labels={labels}
                  collection={h}
                />
              </div>
              <div id="collection-links">
                <LearningCTA
                  art="featured-hero"
                  href={"/catalog?" + query(h.filter)}
                  title={"Explore all " + rows.length + " in the catalog"}
                >
                  {h.guide}
                </LearningCTA>
              </div>
              {slug === "esp32-s3" && <p>Moving from jumper wires to a carrier? See the <a href="/software/iterxai">IterxAI module workflow</a>. Check the exact S3 board revision and header spacing before routing.</p>}
              {(slug === "ai-hardware" || slug === "esp32-s3") && (
                <p>
                  Featured build: the <a href="/guides/esp32-iphone-agent">ESP32 iPhone Agent guide</a> shows how a XIAO ESP32S3 lets an AI control a stock iPhone.
                </p>
              )}
              {slug === "microduck" && (
                <a href="/microduck">Play with Microduck in 3D</a>
              )}
              {slug === "microduck" && (
                <div className="mdHub">
                  <Family />
                </div>
              )}
              <details>
                <summary>Complete index by type ({rows.length})</summary>
                <Groups rows={rows} />
              </details>
            </>
          )}
          <FeaturedSlot path={"/collections/" + slug} />
        </ReadingLayout>
      </div>
    </>
  );
}
