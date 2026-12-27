import { sign } from "@/lib/newsletter/tokens";
import { randomBytes } from "node:crypto";
import { find, hash, record, save } from "@/lib/newsletter/store";
import {
  ready,
  stateless,
  origin,
  local,
  from,
  resend,
  outbox,
} from "@/lib/newsletter/transport.mjs";
import { allowed, bounded, verified } from "@/lib/newsletter/http";
import { mail } from "@/lib/newsletter/mail.mjs";
const reply = (status: number, message: string) =>
  Response.json({ message }, { status });
const accepted = () =>
  reply(
    200,
    "Check your inbox. If eligible, you'll get a confirmation link. Already subscribed? You're all set.",
  );
const unavailable = () =>
  reply(503, "Signups are unavailable. Please try again later.");
const limited = () => reply(429, "Too many requests. Please try again later.");
export async function POST(req: Request) {
  try {
    if (!ready) return unavailable();
    if (req.headers.get("origin") !== origin)
      return reply(403, "Use the ShipAtoms form.");
    if (
      !/^application\/json(?:;|$)/i.test(req.headers.get("content-type") || "")
    )
      return reply(415, "Expected JSON.");
    const raw = await bounded(req);
    if (raw === null) return reply(413, "Request too large.");
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply(400, "Invalid request.");
    }
    if (body?.website) return accepted();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (
      email.length > 254 ||
      !/^[-a-z0-9_+.%]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email) ||
      email.includes("..") ||
      /^\.|\.@|@-|-\.|\.-/.test(email) ||
      email.indexOf("@") > 64
    )
      return reply(400, "Enter a valid email address.");
    if (body.consent !== true)
      return reply(400, "Please agree to receive Field Notes.");
    const ip =
      req.headers
        .get(local ? "x-forwarded-for" : "x-vercel-forwarded-for")
        ?.split(",")[0] || "unknown";
    if (!allowed("ip:" + ip, 20) || !allowed("email:" + email, 5))
      return limited();
    if (!(await verified(body.token)))
      return reply(400, "Security check failed. Please try again.");
    const prev = stateless ? undefined : await find("email", email);
    if (prev && ["confirmed", "bounced", "complained"].includes(prev.status))
      return accepted();
    const now = Date.now(),
      sends = (prev?.sends || []).filter((t) => t > now - 86400000);
    if (sends.length >= 3) return limited();
    const confirm = stateless
        ? sign(email, "confirm")
        : randomBytes(32).toString("hex"),
      unsubscribe = stateless
        ? sign(email, "unsubscribe")
        : randomBytes(32).toString("hex");
    const source = [
      "footer",
      "article",
      "content",
      "scroll",
      "exit",
      "mobile",
    ].includes(body.source)
      ? body.source
      : "footer";
    const pending = stateless
      ? null
      : await save({
          email,
          status: "pending",
          source,
          ip_hash: hash((process.env.NEWSLETTER_IP_SECRET || "mock") + ip),
          confirm_hash: hash(confirm),
          expires: now + 172800000,
          unsubscribe_hash: hash(unsubscribe),
          sends: [...sends, now],
          revision: prev?.revision || "",
        });
    const url = origin + "/api/newsletter/";
    const message = {
      from: from || "Field Notes <notes@example.com>",
      to: email,
      ...mail(
        "Confirm your email",
        "Your project index is one click away.",
        "You asked for ShipAtoms Field Notes. Each week we look at what happens between an AI sketch and working hardware, from PCB layout to the first printed enclosure.",
        [
          [
            "DOUBLE OPT-IN",
            "Confirm my email",
            url + "confirm?token=" + confirm,
            "This link lasts 48 hours. If you didn't sign up, ignore this email.",
          ],
        ],
        url + "unsubscribe?token=" + unsubscribe,
        { confirmation: true },
      ),
    };
    try {
      if (local) outbox(message);
      else await resend("emails", "POST", message);
    } catch {
      if (!pending) return unavailable();
      if (prev) await save({ ...prev, revision: pending.revision });
      else await save({ ...pending, sends: [], confirm_hash: null });
      return unavailable();
    }
    if (!stateless) await record("pending", source).catch(() => {});
    return accepted();
  } catch {
    return unavailable();
  }
}
