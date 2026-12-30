import { accountsBySlug } from "@/lib/source";
import { ownerAvatar } from "@/lib/ownerAvatars";
import { Avatar } from "@/components/Avatar";
import { FlashButton } from "@/components/FlashButton";
import { ReadingLayout } from "@/components/ReadingKit";
import { ActionLink } from "@/components/ShellKit";
import { notFound } from "next/navigation";
import { base, pageInfo } from "@/lib";
import { projects, appPath, browserFlashable } from "@/lib/flash";
import { flashBoards } from "@/lib/flash-boards";
import hub from "@/data/flash-hub.json";
import { Breadcrumb, DetailIntro, RepositoryOwner } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import { PixelDetails, pixelSections } from "../../PixelDetails";
import { Showcase } from "../../Showcase";
import "../../flash.css";

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.values(projects).map(({ slug }) => ({ project: slug }));
type Props = { params: Promise<{ project: string }> };
async function find(props: Props) {
  const { project } = await props.params;
  return (
    Object.entries(projects).find(([, p]) => p.slug === project) ?? notFound()
  );
}
export async function generateMetadata(props: Props) {
  const [, p] = await find(props);
  const info = pageInfo(appPath(p));
  if (!p.cover) return info;
  const image = base + p.cover;
  return {
    ...info,
    openGraph: {
      ...info.openGraph,
      images: [
        {
          url: image,
          width: p.collection ? 960 : 720,
          height: p.collection ? 540 : 405,
          alt: p.name,
        },
      ],
    },
    twitter: { ...info.twitter, images: [image] },
  };
}
export default async function Page(props: Props) {
  const [id, p] = await find(props);
  const entries = hub.entries.filter((e) => e.project === id);
  const boards = flashBoards.filter((b) =>
    entries.some((e) => e.board === b.slug),
  );
  const path = appPath(p);
  const owner = p.repo.match(/^https:\/\/github\.com\/([^/]+)/)?.[1];
  const account = owner ? accountsBySlug.get(owner.toLowerCase()) : undefined;
  // The firmware hub must work without any third-party asset requests.
  return (
    <div className="wrap flash-hub app-showcase">
      <Schema
        path={path}
        objects={[
          {
            "@type": owner ? "SoftwareSourceCode" : "CreativeWork",
            codeRepository: owner ? p.repo : undefined,
            name: p.name,
            description: p.summary,
            url: base + path,
            author: { "@type": "Person", name: p.creator },
            sameAs: p.repo,
            keywords: [p.category, ...boards.map((b) => b.name)],
            image: base + (p.cover ?? boards[0].image),
          },
        ]}
      />
      <Breadcrumb parent={["/flash", "Firmware Hub"]}>{p.name}</Breadcrumb>
      <DetailIntro
        title={p.name}
        context={
          <RepositoryOwner
            name={p.creator}
            href={account?.href || p.repo}
            avatar={<Avatar name={p.creator} url={ownerAvatar(owner, true)} />}
          />
        }
        facts={[
          ["Category", p.category],
          ["License", p.license],
          p.version ? ["Version", p.version] : ["Boards", boards.length],
        ]}
        summary={p.summary}
      >
        <div className="lead-actions">
          <ActionLink primary href="#install">
            Installation
          </ActionLink>
          {p.collection && (
            <ActionLink href="/flash/collections/app-pixels">
              App Pixels
            </ActionLink>
          )}
          <ActionLink href={p.repo}>View on GitHub</ActionLink>
        </div>
      </DetailIntro>
      <ReadingLayout
        items={[
          ["gallery", "Gallery"],
          ["install", "Installation"],
          ...(p.collection ? pixelSections : [["about", "What it is"]]),
          ...(browserFlashable.has(id) ? [["readme", "README button"]] : []),
        ]}
      >
        <Showcase boards={boards} entries={entries} />
        {p.collection ? (
          <PixelDetails app={p} />
        ) : (
          <section id="about">
            <SectionHeading>What it is</SectionHeading>
            <p>{p.about}</p>
            <a href={p.repo}>{p.creator} on GitHub</a>
            <p>
              <a href="/flash#guide">Flashing guide</a>
            </p>
          </section>
        )}
        {browserFlashable.has(id) && (
          <section id="readme">
            <SectionHeading>Share the installer</SectionHeading>
            <FlashButton path={path} name={p.name} />
          </section>
        )}
      </ReadingLayout>
    </div>
  );
}
