import { createHmac, timingSafeEqual } from "node:crypto";
import { find, save, record } from "@/lib/newsletter/store";
import { bounded } from "@/lib/newsletter/http";
import { ready, stateless, preference } from "@/lib/newsletter/transport.mjs";
import { forwardReceived } from "@/lib/newsletter/inbound-forward.mjs";
export async function POST(req: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!ready || !secret) return new Response(null, { status: 503 });
  const id = req.headers.get("svix-id"),
    stamp = req.headers.get("svix-timestamp"),
    raw = await bounded(req, 262144);
  if (
    !id ||
    !stamp ||
    !/^\d+$/.test(stamp) ||
    Math.abs(Date.now() / 1000 - Number(stamp)) > 300 ||
    !raw
  )
    return new Response(null, { status: 400 });
  const expected = createHmac(
    "sha256",
    Buffer.from(secret.replace(/^whsec_/, ""), "base64"),
  )
    .update(id + "." + stamp + "." + raw)
    .digest();
  if (
    !req.headers
      .get("svix-signature")
      ?.split(" ")
      .some((s) => {
        if (!s.startsWith("v1,")) return false;
        const bytes = Buffer.from(s.slice(3), "base64");
        return (
          bytes.length === expected.length && timingSafeEqual(bytes, expected)
        );
      })
  )
    return new Response(null, { status: 401 });
  try {
    const { type, data } = JSON.parse(raw);
    if (
      [
        "email.bounced",
        "email.complained",
        "email.delivered",
        "email.sent",
      ].includes(type)
    ) {
      if (type === "email.bounced" || type === "email.complained") {
        for (const address of data.to) {
          if (stateless) {
            await preference(address.trim().toLowerCase(), false);
            continue;
          }
          const row = await find("email", address.trim().toLowerCase());
          if (row && row.status !== "complained")
            await save({
              ...row,
              status: type === "email.bounced" ? "bounced" : "complained",
              confirm_hash: null,
            });
        }
      }
      if (!stateless) await record(type, "resend", id);
    }
    if (type === "email.received") {
      try {
        await forwardReceived(data?.email_id);
      } catch {
        // Ask Resend to retry; the idempotency key prevents duplicate forwards.
        return new Response(null, { status: 503 });
      }
    }
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
