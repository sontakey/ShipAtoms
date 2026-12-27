import { createHmac, timingSafeEqual } from "node:crypto";
import { ready, stateless } from "./transport.mjs";
type Purpose = "confirm" | "unsubscribe";
function mac(payload: string) {
  return createHmac("sha256", process.env.NEWSLETTER_SIGNING_SECRET!)
    .update(payload)
    .digest("base64url");
}
export function sign(email: string, purpose: Purpose) {
  const payload = Buffer.from(
    JSON.stringify({ email, purpose, issued: Date.now() }),
  ).toString("base64url");
  return payload + "." + mac(payload);
}
export function readSigned(req: Request, purpose: Purpose) {
  const invalid = { status: "invalid", email: "" };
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
  return { status: "ok", email: data.email as string };
}
