import { readDraft, saveDraft } from "@/lib/pcb-art-studio/history";
import {
  publish,
  resolveDraft,
  storageEnabled,
  storedCode,
  snapshotBudget,
} from "@/lib/pcb-art-studio/storage";

export const runtime = "nodejs";
const limit = 1_340_000;
const allowed = snapshotBudget();
const failure = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const origin = req.headers.get("origin"),
    host = req.headers.get("host");
  if (
    !origin ||
    !host ||
    !["https://" + host, "http://" + host].includes(origin)
  )
    return failure(403);
  if (!storageEnabled()) return failure(503);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return failure(415);
  const reader = req.body?.getReader();
  if (!reader || Number(req.headers.get("content-length")) > limit)
    return failure(413);
  const source = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for")?.slice(0, 64)
    : null;
  if (!allowed(source || "local"))
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": "60", "Cache-Control": "no-store" },
    });
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "",
    bytes = 0;
  let draft;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return failure(413);
      }
      body += decoder.decode(value, { stream: true });
    }
    draft = readDraft(body + decoder.decode());
  } catch {
    return failure(400);
  }
  try {
    return Response.json({ code: await publish(draft) }, { status: 201 });
  } catch {
    return failure(503);
  }
}
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code") ?? "";
  if (!storedCode.test(code)) return failure(400);
  try {
    const draft = await resolveDraft(code);
    if (!draft) return failure(404);
    return new Response(saveDraft(draft), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=86400, immutable",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch {
    return failure(503);
  }
}
