export function memberMode(
  env: Record<string, string | undefined> = process.env,
) {
  if (
    env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
    env.CLERK_SECRET_KEY?.trim()
  )
    return "clerk";
  if (
    env.SHIPATOMS_MEMBERSHIP_DEMO_USER &&
    env.NODE_ENV !== "production" &&
    !env.VERCEL &&
    !env.VERCEL_ENV
  )
    return "demo";
  return "off";
}
