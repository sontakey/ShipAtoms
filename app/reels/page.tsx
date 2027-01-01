import { Breadcrumb } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { loadReels } from "@/lib/reels";
import { ReelFeed } from "./ReelFeed";

export const revalidate = 86400;
export const metadata = pageInfo("/reels");

export default async function ReelsPage() {
  const reels = await loadReels();
  return (
    <>
      {reels[0] && <link rel="preload" as="image" href={reels[0].posterWebp} fetchPriority="high" />}
      <Schema path="/reels" />
      <div className="sr-only">
        <Breadcrumb parent={["/demos", "Real demos"]}>Reels</Breadcrumb>
      </div>
      <ReelFeed reels={reels} />
    </>
  );
}
