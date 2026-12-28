import { welcomeMail } from "@/lib/newsletter/mail.mjs";
import {
  stateless,
  preference,
  local,
  origin,
  from,
  resend,
  outbox,
} from "@/lib/newsletter/transport.mjs";
import {
  readSigned,
  referral,
  shareUrl,
  sign,
  validRef,
} from "@/lib/newsletter/tokens";
import { hash, find, save, record } from "@/lib/newsletter/store";
import { redirect, token } from "@/lib/newsletter/http";
export async function GET(req: Request) {
  async function welcome(email: string, unsubscribe: string, ref = "") {
    const response = redirect("confirmed", "ok");
    try {
      const code = referral(email);
      response.headers.set(
        "location",
        origin + "/newsletter/confirmed?status=ok&share=" + code,
      );
      const message = {
        from: from || "Field Notes <notes@example.com>",
        to: email,
        ...welcomeMail(
          origin + "/api/newsletter/unsubscribe?token=" + unsubscribe,
          shareUrl(code),
          Boolean(ref && ref !== code),
        ),
        ...(ref && ref !== code
          ? { tags: [{ name: "referrer", value: ref.split(".")[0] }] }
          : {}),
      };
      if (local) outbox(message);
      else
        await resend(
          "emails",
          "POST",
          message,
          "welcome-" + hash(new URL(req.url).searchParams.get("token") || code),
        );
    } catch {
      console.error("Field Notes welcome delivery failed");
    }
    return response;
  }
  const finish = (s: string) => redirect("confirmed", s);
  try {
    if (stateless) {
      const result = readSigned(req, "confirm");
      if (!result.email) return finish(result.status);
      const status = await preference(result.email, true);
      return status === "ok"
        ? welcome(
            result.email,
            sign(result.email, "unsubscribe", "", result.issued),
            result.ref,
          )
        : finish(status);
    }
    const key = token(req),
      row = key && (await find("confirm_hash", key));
    if (!row || row.status !== "pending") return finish("invalid");
    if (row.expires <= Date.now()) return finish("expired");
    const result = await preference(row.email, true);
    if (result === "preferences") return finish(result);
    try {
      await save({ ...row, status: "confirmed", confirm_hash: null });
    } catch {
      const current = await find("email", row.email);
      if (current?.status !== "confirmed") await preference(row.email, false);
      return finish("error");
    }
    await record("confirmed", row.source).catch(() => {});
    const params = new URL(req.url).searchParams;
    const unsubscribe = hash("unsubscribe:" + params.get("token"));
    if (hash(unsubscribe) !== row.unsubscribe_hash) {
      const response = finish("ok");
      response.headers.set(
        "location",
        origin + "/newsletter/confirmed?status=ok&share=" + referral(row.email),
      );
      return response;
    }
    return welcome(row.email, unsubscribe, validRef(params.get("ref")));
  } catch {
    return finish("error");
  }
}
