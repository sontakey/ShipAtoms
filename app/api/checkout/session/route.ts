import { CartError } from "@/lib/checkout/catalog";
import { serverCheckoutEnabled, stripeKeyProblem } from "@/lib/checkout/flags";
import { createCheckoutSession, requestOrigin } from "@/lib/checkout/server";
import { checkoutStore } from "@/lib/checkout/store";
import { stripeClient } from "@/lib/checkout/stripe";
import { allowed } from "@/lib/newsletter/http";

export const dynamic = "force-dynamic";
const reply = (status: number, message: string) =>
  Response.json({ message }, { status });

export async function POST(req: Request) {
  if (!serverCheckoutEnabled())
    return reply(404, "Direct checkout is not open yet.");
  const problem = stripeKeyProblem();
  if (problem) return reply(503, problem);
  const store = await checkoutStore();
  // Serverless instances do not share /tmp, so production needs Supabase.
  if (process.env.VERCEL_ENV === "production" && store.kind === "file")
    return reply(503, "Order storage is not configured.");
  const ip = req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  if (!allowed("checkout-ip:" + ip, 30))
    return reply(429, "Too many checkout attempts. Try again in an hour.");
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type") || ""))
    return reply(415, "Send JSON.");
  const raw = await req.text();
  if (raw.length > 20000) return reply(413, "Cart is too large.");
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, "Send a valid cart.");
  }
  try {
    const { url, sessionId } = await createCheckoutSession(
      body,
      requestOrigin(req),
      stripeClient(),
      store,
    );
    return Response.json({ url, sessionId });
  } catch (error) {
    if (error instanceof CartError) return reply(400, error.message);
    console.error("checkout session failed", error);
    return reply(502, "Checkout is unavailable. Try again in a minute.");
  }
}
