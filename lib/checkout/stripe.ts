import Stripe from "stripe";
import { stripeKeyProblem } from "./flags";

export const STRIPE_API_VERSION = "2026-12-16.endive";

// One client per key. Never a global key: each call site gets a configured
// instance, and live keys are refused here as well as in the routes.
let cached: { key: string; client: Stripe } | undefined;
export function stripeClient(env: Record<string, string | undefined> = process.env) {
  const problem = stripeKeyProblem(env);
  if (problem) throw Error(problem);
  const key = env.STRIPE_SECRET_KEY!;
  if (cached?.key !== key)
    cached = {
      key,
      client: new Stripe(key, {
        apiVersion: STRIPE_API_VERSION,
        maxNetworkRetries: 2,
        appInfo: { name: "ShipAtoms PCB Art" },
      }),
    };
  return cached.client;
}
