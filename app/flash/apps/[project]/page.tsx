import { FlashButton } from "@/components/FlashButton";
import { notFound } from "next/navigation";
import { base, pageInfo } from "@/lib";
import { projects, appPath, browserFlashable } from "@/lib/flash";
import { flashBoards } from "@/lib/flash-boards";
import hub from "@/data/flash-hub.json";
import { Breadcrumb, DetailIntro, SectionNav } from "@/components/PageKit";
import { SectionHeading } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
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
      images: [{ url: image, width: 720, height: 405, alt: p.name }],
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
  return (
    <div className="wrap flash-hub app-showcase">
      <Schema
        path={path}
        objects={[
          {
            "@type": "SoftwareApplication",
            name: p.name,
            description: p.summary,
            url: base + path,
            author: { "@type": "Person", name: p.creator },
            license: p.license,
            sameAs: p.repo,
            applicationCategory: p.category,
            availableOnDevice: boards.map((b) => b.name),
            image: base + (p.cover ?? boards[0].image),
            screenshot: p.media?.map((m) => base + m.image),
          },
        ]}
      />
      <Breadcrumb parent={["/flash", "Firmware Hub"]}>{p.name}</Breadcrumb>
      <DetailIntro
        title={p.name}
        context={
          <small>
            {p.category} · {p.creator} · {p.license}
          </small>
        }
        summary={p.summary}
      >
        {null}
      </DetailIntro>
      <SectionNav label="Firmware resources">
        <a href="#gallery">Gallery</a>
        <a href="#install">Installation</a>
        <a href="#about">What it is</a>
        {browserFlashable.has(id) && <a href="#readme">README button</a>}
        <a href="/flash#guide">Flashing guide</a>
        <a href={p.repo}>View on GitHub</a>
      </SectionNav>
      <Showcase boards={boards} entries={entries} />
      <section id="about">
        <SectionHeading>What it is</SectionHeading>
        <p>{p.about}</p>
        <a href={p.repo}>{p.creator} on GitHub</a>
      </section>
      {browserFlashable.has(id) && (
        <section id="readme">
          <SectionHeading>Share the installer</SectionHeading>
          <FlashButton path={path} name={p.name} />
        </section>
      )}
    </div>
  );
}
