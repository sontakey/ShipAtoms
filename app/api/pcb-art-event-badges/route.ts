import { z } from "zod";
import { allowed, bounded } from "@/lib/newsletter/http";
import { request } from "@/lib/newsletter/transport.mjs";

const line = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\x00-\x1f\x7f\u2028\u2029]+$/);
const submission = z.object({
  name: line,
  email: z.string().trim().max(254).pipe(z.email()),
  event: line,
  date: z.iso.date(),
  quantity: z.union([
    z
      .string()
      .regex(/^[1-9]\d{0,5}$/)
      .transform(Number),
    z.number().int().min(1).max(999999),
  ]),
  notes: z.string().trim().max(1500).optional(),
  website_confirm: z.literal("").optional(),
});
const reply = (status: number, message: string) =>
  Response.json({ message }, { status });
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  if (!allowed("badge-quote-ip:" + ip, 20))
    return reply(429, "Too many attempts. Try again in an hour.");
  const invalid = () =>
    reply(400, "Check your name, email, event, date and badge count.");
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type") || ""))
    return invalid();
  let body: unknown;
  try {
    body = JSON.parse((await bounded(req, 10000)) || "");
  } catch {
    return invalid();
  }
  const parsed = submission.safeParse(body);
  if (!parsed.success) return invalid();
  const { name, email, event, date, quantity, notes } = parsed.data;
  if (
    date <
    new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" }).format(
      new Date(),
    )
  )
    return reply(400, "Choose today or a future event date.");
  if (!allowed("badge-quote-email:" + email.toLowerCase(), 5))
    return reply(429, "Submission limit reached. Try again in an hour.");
  if (
    process.env.NEWSLETTER_MODE === "mock" ||
    process.env.VERCEL_ENV !== "production"
  )
    return Response.json({
      mock: true,
      message:
        "Preview only. Your request passed validation. No email was sent.",
    });
  const unavailable = () =>
    reply(
      503,
      "We couldn't send your request. Try again or email hello@shipatoms.com.",
    );
  const key = process.env.RESEND_API_KEY;
  if (!key) return unavailable();
  try {
    await request(
      "https://api.resend.com/emails",
      { Authorization: "Bearer " + key },
      "POST",
      {
        from: process.env.NEWSLETTER_FROM || "ShipAtoms <hello@shipatoms.com>",
        to: ["hello@shipatoms.com"],
        reply_to: email,
        subject: "PCB event badge request · " + event,
        text: [
          "Name: " + name,
          "Email: " + email,
          "Event or company: " + event,
          "Event date: " + date,
          "Estimated quantity: " + quantity,
          "",
          notes || "No notes.",
        ].join("\n"),
      },
    );
    return reply(200, "Request received. We'll reply by email.");
  } catch {
    return unavailable();
  }
}
