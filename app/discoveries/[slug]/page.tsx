import { MemberSave } from "@/components/MemberSave";
import { accountsBySlug } from "@/lib/source";
import { Avatar } from "@/components/Avatar";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { Photo } from "@/components/Photo";
import { cardMedia } from "@/lib/cardMedia";
import { ActionLink } from "@/components/ShellKit";
import { ReadingLayout } from "@/components/ReadingKit";
import { DemoStrip } from "@/components/DemoStrip";
import { droneLinks, underwaterLinks } from "@/lib/drone-links";
import { tinymlLinks } from "@/lib/tinyml-links";
import { WearableMedia, WearableMark } from "@/components/WearableMedia";
import media from "@/data/wearable-media.json";
import physical from "@/data/physical-ai.json";
import lessons from "@/data/physical-lessons.json";
import { Copy } from "@/components/Copy";
import { VoiceDetails } from "@/components/VoiceDetails";
import {
  Breadcrumb,
  DetailIntro,
  RepositoryOwner,
  SectionNav,
} from "@/components/PageKit";
import { DetailLayout, Panel, CardGrid } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { discoveryPath, guides, repositoryEntryUrl } from "@/lib/discoveries";
import { token } from "@/lib/filters";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.href.split("/")[2] }));
}
export async function generateMetadata({ params }: Props) {
  return pageInfo("/discoveries/" + (await params).slug);
}
export default async function Guide({ params }: Props) {
  const href = "/discoveries/" + (await params).slug;
  const g = guides.find((r) => r.href === href)!;
  const owner = g.repo.split("/")[0];
  const account = accountsBySlug.get(owner.toLowerCase());
  const image = cardMedia(href);
  const repo = "https://github.com/" + g.repo;
  const wearable = Object.hasOwn(media, repo);
  const entry = physical.find((x) => x.href === href);
  const lesson = entry && lessons[entry.slug as keyof typeof lessons];
  const topic = guides.filter((r) => r.topics[0] === g.topics[0]);
  const start = topic.indexOf(g);
  const peers = [
    ...topic.slice(start + 1),
    ...topic.slice(0, start),
    ...guides.filter(
      (r) =>
        r.topics[0] !== g.topics[0] &&
        r.topics.some((t) => g.topics.includes(t)),
    ),
  ].slice(0, 3);
  return (
    <article className="wrap blockpad illustrated">
      <Schema
        path={href}
        objects={[
          { "@type": "SoftwareSourceCode", name: g.name, codeRepository: repo },
        ]}
      />
      <Breadcrumb parent={[discoveryPath, "Hardware discoveries"]}>
        {g.name}
      </Breadcrumb>
      <DetailIntro
        title={g.name?.split(/(?<=[a-z])(?=[A-Z])/).map((part, i) => (
          <span key={i}>
            {i > 0 && <wbr />}
            {part}
          </span>
        ))}
        context={
          <RepositoryOwner
            name={owner}
            href={account?.href || "https://github.com/" + owner}
            avatar={
              wearable && media[repo as keyof typeof media].logo ? (
                <WearableMark repo={repo} />
              ) : (
                <Avatar name={owner} url={ownerAvatar(owner)} />
              )
            }
          />
        }
        facts={[
          ["Chip", g.chips?.join(", ")],
          ["License", g.license],
          ["Stars", g.stars?.toLocaleString("en-US")],
          ["Difficulty", entry?.difficulty],
        ]}
        summary={lesson?.[0] ?? g.summary!}
        media={
          wearable ? (
            <WearableMedia repo={repo} priority />
          ) : (
            image && (
              <Photo
                priority
                src={image}
                alt={g.repo + " reference"}
                caption={
                  image.startsWith("/products/") && "Compatible hardware"
                }
              />
            )
          )
        }
      >
        {g.archived && <p>Archived repository</p>}
        <div className="lead-actions">
          <MemberSave project={"d:" + href.slice(13)} />
          <ActionLink primary href={repo}>
            View on GitHub
          </ActionLink>
          <ActionLink href="#start">First experiment</ActionLink>
        </div>
      </DetailIntro>

      <ReadingLayout
        items={[
          ...(entry && lesson ? [["physical", "Robot build notes"]] : []),
          ["start", "First experiment"],
          ["source", "Source and license"],
        ]}
      >
        <DemoStrip project={href.split("/")[2]} />
        <VoiceDetails slug={href.split("/")[2]} />
        <DetailLayout
          aside={
            <Panel title="Source and license" id="source">
              <small>{g.topics.join(" · ")}</small>
              <a href={repo}>{g.repo}</a>
              <p>{g.license}. Check the terms for each file before reuse.</p>
              <a href={g.post}>Discovery post on X</a>
            </Panel>
          }
        >
          {entry && lesson && (
            <Panel title="Robot build notes" id="physical">
              <small>
                {entry.type} · {entry.difficulty} · {entry.hardware.join(" · ")}
              </small>
              <p>{entry.summary}</p>
              <h3>Before you start</h3>
              <p>{lesson[1]}</p>
              <p>
                {entry.exercise} {entry.check}
              </p>
              <Copy
                label="Copy experiment prompt"
                value={[
                  "Help me learn " + entry.name + " using " + entry.source,
                  entry.exercise,
                  entry.check,
                  "Start with a simulation or a disconnected test. Cite the source revision and flag unknown limits.",
                ].join("\n")}
              />
              <p>
                <a href="/physical-ai/learn">Follow the beginner build path</a>
              </p>
            </Panel>
          )}
          {g.repo === "sin1n24/electronic-parts-3d" && <SectionNav label="Enclosure walkthrough"><a href="/software/electronic-parts-3d">Check a connector opening in CAD</a></SectionNav>}
          <Panel title="First experiment" id="start">
            <p>{g.task}</p>
            {g.href === "/discoveries/espargos--esp-sdr" && <p>See how <a href="/projects/keven-crick--esp32-space-observatory">ESP32 Space Observatory</a> uses these samples to identify passing satellites.</p>}
            {g.files?.length ? (
              <>
                <h3>Inside the repository</h3>
                <ul>
                  {g.files.map((f) => (
                    <li key={f}>
                      <a href={repositoryEntryUrl(g.repo, f)}>{f}</a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </Panel>
        </DetailLayout>
        {["Mentra-Community/MentraOS", "rayl15/OpenVision"].includes(
          g.repo,
        ) && (
          <p>
            <a href="/projects/basedhardware--openglass">
              Compare OpenGlass and trace a camera frame over Bluetooth
            </a>
          </p>
        )}
        <CardGrid
          items={peers.map((p) => ({
            href: p.href,
            title: p.name!,
            description: p.summary!,
          }))}
        />
        <SectionNav label="Project resources">
          {underwaterLinks.has(href) && (
            <a href="/collections/ai-underwater-robots">Underwater robots</a>
          )}
          {droneLinks.has(href) && (
            <a href="/collections/ai-drones-rovers">Drones &amp; rovers</a>
          )}
          {tinymlLinks.has(href) && (
            <a href="/collections/tinyml-sensors">
              TinyML for Audio &amp; Sensors
            </a>
          )}
          {entry && <a href="/physical-ai">Physical AI</a>}
          <a href={"/catalog?topic=" + token(g.topics[0])}>
            Explore {g.topics[0]}
          </a>
        </SectionNav>
      </ReadingLayout>
    </article>
  );
}
