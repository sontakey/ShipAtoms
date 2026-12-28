import { card } from "@/lib/share-card";
import sharp from "sharp";
import { bySlug } from "@/lib/sharing";
import { artCache } from "@/lib/share-art";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const p = bySlug.get((await params).slug);
  if (!p) return new Response(null, { status: 404 });
  const png = await sharp(Buffer.from(card(p)))
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": artCache },
  });
}
