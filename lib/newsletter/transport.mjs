import fs from "node:fs";
import { randomUUID } from "node:crypto";
const env = process.env;
export const live =
  env.NEWSLETTER_MODE === "production" &&
  env.VERCEL_ENV === "production" &&
  env.NODE_ENV === "production" &&
  env.VERCEL === "1";
export const local =
  env.NEWSLETTER_MODE === "mock" && env.VERCEL_ENV !== "production";
export const origin = live ? "https://shipatoms.com" : "http://127.0.0.1:3348";
export const segment = env.RESEND_NEWSLETTER_SEGMENT_ID,
  topic = env.RESEND_NEWSLETTER_TOPIC_ID;
export const from = env.NEWSLETTER_FROM;
export const stateless = live && !env.SUPABASE_URL;
export const ready =
  local ||
  Boolean(
    live &&
    segment &&
    topic &&
    from &&
    env.RESEND_API_KEY &&
    env.NEWSLETTER_POSTAL_ADDRESS?.trim() &&
    env.NEWSLETTER_POSTAL_ADDRESS.trim() !== "Local preview only" &&
    env.RESEND_WEBHOOK_SECRET &&
    env.NEWSLETTER_IP_SECRET &&
    (stateless
      ? env.NEWSLETTER_SIGNING_SECRET?.length >= 32
      : env.SUPABASE_URL?.startsWith("https://") &&
        env.SUPABASE_SERVICE_ROLE_KEY),
  );
export async function request(
  url,
  headers,
  method,
  body,
  allowMissing = false,
) {
  const result = await fetch(url, {
    method,
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  });
  if (allowMissing && result.status === 404) return null;
  if (!result.ok) throw Error("Newsletter service unavailable");
  return result;
}
export async function database(
  path,
  method = "GET",
  body,
  prefer = "return=representation",
) {
  if (stateless || !live || !ready) throw Error("Storage disabled");
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  return (
    await request(
      env.SUPABASE_URL + "/rest/v1/newsletter_" + path,
      { apikey: key, Authorization: "Bearer " + key, Prefer: prefer },
      method,
      body,
    )
  ).json();
}
export async function resend(path, method = "GET", body, idempotencyKey = "") {
  if (!live || !ready) throw Error("Delivery disabled");
  return request(
    "https://api.resend.com/" + path,
    { Authorization: "Bearer " + env.RESEND_API_KEY, ...(idempotencyKey ? {"Idempotency-Key":idempotencyKey} : {}) },
    method,
    body,
    method === "GET",
  );
}
export function outbox(message) {
  if (!local) throw Error("Mock only");
  if (env.NEWSLETTER_MOCK_FAILURE === "500") throw Error("500");
  if (env.NEWSLETTER_MOCK_FAILURE === "timeout")
    throw new DOMException("timeout", "TimeoutError");
  fs.mkdirSync(".newsletter-outbox", { recursive: true, mode: 0o700 });
  fs.writeFileSync(
    ".newsletter-outbox/" + randomUUID() + ".json",
    JSON.stringify(message, null, 2),
    { mode: 0o600 },
  );
}
export async function preference(email, subscribe) {
  if (local)
    return env.NEWSLETTER_MOCK_PREFERENCES === "1" && subscribe
      ? "preferences"
      : "ok";
  const path = "contacts/" + encodeURIComponent(email);
  const contact = await resend(path);
  if (!contact) {
    if (!subscribe) return "ok";
    await resend("contacts", "POST", {
      email,
      segments: [{ id: segment }],
    });
  } else if (subscribe) {
    if ((await contact.json()).unsubscribed) return "preferences";
    await resend(path + "/segments/" + encodeURIComponent(segment), "POST");
  }
  await resend(path + "/topics", "PATCH", [
    { id: topic, subscription: subscribe ? "opt_in" : "opt_out" },
  ]);
  return "ok";
}
