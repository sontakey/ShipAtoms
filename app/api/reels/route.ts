import { NextResponse } from "next/server";
import { getReelsPage, loadReels, parseReelSort, REELS_PAGE_SIZE } from "@/lib/reels";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sort = parseReelSort(searchParams.get("sort"));
  const cursorRaw = Number(searchParams.get("cursor") || "0");
  const limitRaw = Number(searchParams.get("limit") || String(REELS_PAGE_SIZE));
  const excludeId = searchParams.get("exclude") || null;

  const cursor = Number.isFinite(cursorRaw) && cursorRaw >= 0 ? Math.floor(cursorRaw) : 0;
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(50, Math.floor(limitRaw)) : REELS_PAGE_SIZE;

  const reels = await loadReels();
  const page = getReelsPage(reels, { sort, cursor, limit, excludeId });

  return NextResponse.json(page, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
