import { artworkCard } from "@/lib/pcb-art-studio/social";
import { resolveDraft } from "@/lib/pcb-art-studio/storage";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const failure = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  try {
    const draft = await resolveDraft(code ?? "v20");
    if (!draft) return failure(404);
    const png = await artworkCard(
      draft.design,
      draft.art,
      code ? undefined : "studio",
    );
    return new Response(new Uint8Array(png), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control":
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return failure(503);
  }
}
