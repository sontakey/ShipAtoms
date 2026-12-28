import { createHmac, timingSafeEqual } from "node:crypto";
import { local, ready, stateless } from "./transport.mjs";
type Purpose = "confirm" | "unsubscribe";
function secret() {
  const key = process.env.NEWSLETTER_SIGNING_SECRET;
  if (key && key.length >= 32) return key;
  if (local) return "shipatoms-local-mock-referrals-only";
  throw Error("Newsletter signing secret unavailable");
}
export function referral(email: string) {
  const id = mac("subscriber:" + email.trim().toLowerCase()).slice(0, 22);
  return id + "." + mac("referral:" + id);
}
export function validRef(value: unknown) {
  if (
    typeof value !== "string" ||
    value.length !== 66 ||
    !/^[-_A-Za-z0-9]{22}\.[-_A-Za-z0-9]{43}$/.test(value)
  )
    return "";
  const [id, sig] = value.split(".");
  return timingSafeEqual(Buffer.from(mac("referral:" + id)), Buffer.from(sig))
    ? value
    : "";
}
export const shareUrl = (code: string) =>
  "https://shipatoms.com/newsletter?ref=" + code;
function mac(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}
export function sign(
  email: string,
  purpose: Purpose,
  ref = "",
  issued = Date.now(),
) {
  const payload = Buffer.from(
    JSON.stringify({ email, purpose, ref: validRef(ref) || undefined, issued }),
  ).toString("base64url");
  return payload + "." + mac(payload);
}
export function readSigned(req: Request, purpose: Purpose) {
  const invalid = { status: "invalid", email: "", ref: "", issued: 0 };
  const token = new URL(req.url).searchParams.get("token") || "";
  if (
    !ready ||
    !stateless ||
    !/^[-_a-zA-Z0-9]{1,1024}\.[-_a-zA-Z0-9]{43}$/.test(token)
  )
    return invalid;
  const [payload, sig] = token.split(".");
  if (!timingSafeEqual(Buffer.from(mac(payload)), Buffer.from(sig)))
    return invalid;
  const data = JSON.parse(Buffer.from(payload, "base64url").toString());
  if (
    data.purpose !== purpose ||
    !Number.isSafeInteger(data.issued) ||
    data.issued > Date.now() + 60000
  )
    return invalid;
  if (purpose === "confirm" && Date.now() - data.issued >= 172800000)
    return { ...invalid, status: "expired" };
  return {
    status: "ok",
    issued: data.issued as number,
    ref: validRef(data.ref),
    email: data.email as string,
  };
}
