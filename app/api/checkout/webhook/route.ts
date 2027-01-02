import { stripeKeyProblem } from "@/lib/checkout/flags";
import { handleEvent, requestOrigin } from "@/lib/checkout/server";
import { checkoutStore } from "@/lib/checkout/store";
import { stripeClient } from "@/lib/checkout/stripe";

export const dynamic = "force-dynamic";

// Stripe retries on any non-2xx. Signature failures get 400 and are never
// processed. Handler errors get 500 so Stripe retries; processing converges.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const problem = stripeKeyProblem();
  if (!secret || problem)
    return Response.json({ message: problem || "Webhook secret missing" }, { status: 503 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return Response.json({ message: "Missing signature" }, { status: 400 });
  const body = await req.text();
  const stripe = stripeClient();
  let event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return Response.json({ message: "Bad signature" }, { status: 400 });
  }
  try {
    const result = await handleEvent(event, await checkoutStore(), requestOrigin(req), stripe);
    return Response.json({ received: true, ...result });
  } catch (error) {
    console.error("webhook failed", event.type, event.id, error);
    return Response.json({ message: "Processing failed" }, { status: 500 });
  }
}
