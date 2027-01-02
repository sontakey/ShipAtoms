import { checkoutStore } from "@/lib/checkout/store";

export const dynamic = "force-dynamic";

const page = (text: string) =>
  new Response(
    '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>ShipAtoms</title>' +
      '<body style="font-family:sans-serif;background:#eef6f1;color:#1c2a23;padding:40px">' +
      "<p>" + text + '</p><p><a href="/pcb-art/marketplace" style="color:#2d5a43">Back to PCB art</a></p></body>',
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );

async function unsubscribe(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return false;
  return (await checkoutStore()).unsubscribe(token);
}
// GET from the email link. POST is RFC 8058 one-click from the mail client.
export async function GET(req: Request) {
  await unsubscribe(req);
  return page("You are unsubscribed. We will not email you about this cart again.");
}
export async function POST(req: Request) {
  await unsubscribe(req);
  return new Response(null, { status: 204 });
}
