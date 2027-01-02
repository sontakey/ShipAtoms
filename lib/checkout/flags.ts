// Direct checkout stays off unless a flag turns it on. Production keeps the
// DIY fab handoff until NEXT_PUBLIC_CHECKOUT_ENABLED is set to "true".
type Env = Record<string, string | undefined>;

// Client components: Next.js inlines this at build time.
export const checkoutEnabled =
  process.env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true";

export function serverCheckoutEnabled(env: Env = process.env) {
  return (
    env.CHECKOUT_ENABLED === "true" || env.NEXT_PUBLIC_CHECKOUT_ENABLED === "true"
  );
}

export const isLiveKey = (key = "") => /^(sk|rk)_live_/.test(key);

// A live key is refused unless ALLOW_LIVE_CHECKOUT is "true".
export function stripeKeyProblem(env: Env = process.env) {
  const key = env.STRIPE_SECRET_KEY;
  if (!key) return "Stripe is not configured.";
  if (isLiveKey(key) && env.ALLOW_LIVE_CHECKOUT !== "true")
    return "Live Stripe keys are blocked until ALLOW_LIVE_CHECKOUT is set.";
  return "";
}

// Test mode covers local, preview and any non-live key. Emails in test mode
// only ever go to shipatoms.com addresses.
export function testMode(env: Env = process.env) {
  return env.VERCEL_ENV !== "production" || !isLiveKey(env.STRIPE_SECRET_KEY);
}
