import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/PageKit";
import { base } from "@/lib";
import {
  findReelById,
  getReelsPage,
  INITIAL_REELS_COUNT,
  loadReels,
  reelSeoDescription,
  reelSeoTitle,
  reelVideoSchema,
  staticReelIds,
} from "@/lib/reels";
import { ReelFeed } from "../ReelFeed";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return staticReelIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const reels = await loadReels();
  const reel = findReelById(reels, id);
  if (!reel) return {};
  const path = "/reels/" + reel.id;
  const url = base + path;
  const title = reelSeoTitle(reel);
  const description = reelSeoDescription(reel);
  const posterUrl = reel.posterOg;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "ShipAtoms",
      locale: "en_US",
      title,
      description,
      url,
      images: [
        {
          url: posterUrl,
          width: reel.width,
          height: reel.height,
          alt: reel.title,
        },
      ],
      ...(reel.photos?.length ? {} : { videos: [
        {
          url: reel.videoUrl,
          secureUrl: reel.videoUrl,
          type: "video/mp4",
          width: reel.width,
          height: reel.height,
        },
      ] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [posterUrl],
    },
  };
}

export default async function ReelClipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reels = await loadReels();
  const target = findReelById(reels, id);
  if (!target) notFound();

  const restPage = getReelsPage(reels, {
    sort: "hot",
    cursor: 0,
    limit: INITIAL_REELS_COUNT - 1,
    excludeId: target.id,
  });
  const initialItems = [target, ...restPage.items];
  const schema = reelVideoSchema(target, "/reels/" + target.id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\u003c"),
        }}
      />
      <link rel="preload" as="image" href={target.posterWebp} fetchPriority="high" />
      <div className="sr-only">
        <Breadcrumb parent={["/reels", "Reels"]}>{target.title}</Breadcrumb>
      </div>
      <ReelFeed
        reels={initialItems}
        initialId={target.id}
        totalCount={reels.length}
        initialNextCursor={restPage.nextCursor}
      />
    </>
  );
}
