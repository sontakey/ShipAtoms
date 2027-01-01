import { Breadcrumb } from "@/components/PageKit";
import { Schema } from "@/components/Schema";
import { pageInfo } from "@/lib";
import { getReelsPage, INITIAL_REELS_COUNT, loadReels } from "@/lib/reels";
import { ReelFeed } from "./ReelFeed";

export const revalidate = 86400;
export const metadata = pageInfo("/reels");

export default async function ReelsPage() {
  const reels = await loadReels();
  const firstPage = getReelsPage(reels, {
    sort: "hot",
    cursor: 0,
    limit: INITIAL_REELS_COUNT,
  });
  const first = firstPage.items[0];
  return (
    <>
      {first && <link rel="preload" as="image" href={first.posterWebp} fetchPriority="high" />}
      <Schema path="/reels" />
      <div className="sr-only">
        <Breadcrumb parent={["/demos", "Real demos"]}>Reels</Breadcrumb>
        <nav aria-label="Top hardware demo reels">
          {firstPage.items.map((r) => (
            <a key={r.id} href={"/reels/" + r.id}>
              {r.title}
            </a>
          ))}
        </nav>
      </div>
      <ReelFeed
        reels={firstPage.items}
        totalCount={firstPage.total}
        initialNextCursor={firstPage.nextCursor}
      />
    </>
  );
}
