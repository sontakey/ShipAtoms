import { placements } from "@/lib/advertising";
import { z } from "zod";
import { allowed, bounded } from "@/lib/newsletter/http";
import { request } from "@/lib/newsletter/transport.mjs";

const https = z
  .string()
  .trim()
  .max(512)
  .regex(/^https:\/\/[^\s\\]+$/i)
  .pipe(z.url({ protocol: /^https$/ }))
  .refine((value) => {
    const u = new URL(value);
    return !u.username && !u.password;
  });
const line = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\r\n]+$/);
const submission = z.object({
  name: line,
  company: line,
  email: z.string().trim().max(254).pipe(z.email()),
  website: z.union([z.literal(""), https]).optional(),
  placement: z.enum(placements),
  message: z.string().trim().min(10).max(1500),
  website_confirm: z.literal("").optional(),
});
const reply = (status: number, message: string) =>
  Response.json({ message }, { status });
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  if (!allowed("advertise-ip:" + ip, 20))
    return reply(429, "Too many attempts. Try again in an hour.");
  const invalid = () =>
    reply(
      400,
      "Check all fields. Use HTTPS for your website and 10 to 1500 characters for your message.",
    );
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
  const { name, company, email, website, placement, message } = parsed.data;
  if (!allowed("advertise-email:" + email.toLowerCase(), 5))
    return reply(429, "Submission limit reached. Try again in an hour.");
  if (
    process.env.NEWSLETTER_MODE === "mock" ||
    process.env.VERCEL_ENV !== "production"
  )
    return Response.json({
      mock: true,
      message:
        "Preview only. Your inquiry passed validation. No email was sent.",
    });
  const unavailable = () =>
    reply(503, "We couldn't send your inquiry. Please try again later.");
  const key = process.env.RESEND_API_KEY;
  if (!key) return unavailable();
  const inbox = "hello@shipatoms.com";
  try {
    await request(
      "https://api.resend.com/emails",
      { Authorization: "Bearer " + key },
      "POST",
      {
        from: process.env.NEWSLETTER_FROM || "ShipAtoms <hello@shipatoms.com>",
        to: [inbox],
        reply_to: email,
        subject: "ShipAtoms advertising inquiry: " + company,
        text: [
          "Name: " + name,
          "Work email: " + email,
          "Company: " + company,
          "Website: " + (website || "None"),
          "Placement: " + placement,
          "",
          message,
        ].join("\n"),
      },
    );
    return reply(200, "Inquiry received. We'll reply by email.");
  } catch {
    return unavailable();
  }
}
