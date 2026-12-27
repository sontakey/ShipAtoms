import { local, origin, ready, request } from "./transport.mjs";
import { hash } from "./store";
const limits = new Map<string, number[]>();
export function allowed(key: string, max: number) {
  const now = Date.now(),
    k = hash((process.env.NEWSLETTER_IP_SECRET || "mock") + key);
  if (limits.size >= 10000) {
    for (const [id, times] of limits)
      if (times[times.length - 1] <= now - 3600000) limits.delete(id);
    if (limits.size >= 10000 && !limits.has(k)) return false;
  }
  const times = (limits.get(k) || []).filter((t) => t > now - 3600000);
  if (times.length >= max) return false;
  limits.set(k, [...times, now]);
  return true;
}
export async function bounded(req: Request, max = 4096) {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const data = new Uint8Array(max);
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) return new TextDecoder().decode(data.subarray(0, size));
    if (size + value.length > max) {
      void reader.cancel();
      return null;
    }
    data.set(value, size);
    size += value.length;
  }
}
export async function verified(token: unknown) {
  if (
    !process.env.TURNSTILE_SECRET_KEY ||
    !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  )
    return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  if (local) return token === "mock-pass";
  const res = await request(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {},
    "POST",
    { secret: process.env.TURNSTILE_SECRET_KEY, response: token },
  );
  const data = await res!.json();
  return (
    data.success === true &&
    data.action === "newsletter" &&
    data.hostname === new URL(origin).hostname
  );
}
export function token(req: Request) {
  const t = new URL(req.url).searchParams.get("token") || "";
  return ready && /^[a-f0-9]{64}$/.test(t) ? hash(t) : "";
}
export function redirect(page: string, status: string) {
  const headers = new Headers({
    location: origin + "/newsletter/" + page + "?status=" + status,
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  });
  if (status === "ok")
    headers.set(
      "Set-Cookie",
      "sa_sub=1; Path=/; SameSite=Lax; Max-Age=" +
        (page === "confirmed" ? 31536000 : 0) +
        (local ? "" : "; Secure"),
    );
  return new Response(null, { status: 303, headers });
}
