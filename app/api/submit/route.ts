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
const submission = z.object({
  repo: https.refine((value) => {
    const u = new URL(value);
    return (
      !u.port &&
      !u.search &&
      !u.hash &&
      (u.hostname === "github.com"
        ? /^\/[\w.-]+\/[\w.-]+\/?$/.test(u.pathname)
        : u.hostname === "gitlab.com" &&
          /^\/[\w.-]+(?:\/[\w.-]+)+\/?$/.test(u.pathname) &&
          !u.pathname.includes("/-/"))
    );
  }),
  demo: z.union([z.literal(""), https]).optional(),
  email: z.string().trim().max(254).pipe(z.email()),
  hardware: z
    .string()
    .trim()
    .max(160)
    .regex(/^[^\r\n]*$/)
    .optional(),
  notes: z.string().trim().min(10).max(1500),
  website: z.literal("").optional(),
});
const reply = (status: number, message: string) =>
  Response.json({ message }, { status });
export async function POST(req: Request) {
  const ip =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0] || "local";
  if (!allowed("build-ip:" + ip, 20))
    return reply(429, "Too many attempts. Try again in an hour.");
  const invalid = () =>
    reply(
      400,
      "Check the repository URL, email and notes. Use HTTPS for all links.",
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
  const { repo, demo, email, hardware, notes } = parsed.data;
  if (!allowed("build-email:" + email.toLowerCase(), 5))
    return reply(429, "Submission limit reached. Try again in an hour.");
  if (
    process.env.NEWSLETTER_MODE === "mock" ||
    process.env.VERCEL_ENV !== "production"
  )
    return Response.json({
      mock: true,
      message: "Preview only. Your build passed validation. No email was sent.",
    });
  const unavailable = () =>
    reply(503, "We couldn't send your build. Please try again later.");
  const key = process.env.RESEND_API_KEY;
  if (!key) return unavailable();
  const inbox = "fieldnotes@shipatoms.com";
  try {
    await request(
      "https://api.resend.com/emails",
      { Authorization: "Bearer " + key },
      "POST",
      {
        from: process.env.NEWSLETTER_FROM || inbox,
        to: [inbox],
        reply_to: email,
        subject: "Build submission: " + new URL(repo).pathname.slice(1, 120),
        text: [
          "Repository: " + repo,
          "Demo: " + (demo || "None"),
          "Maker: " + email,
          "Hardware: " + (hardware || "Unspecified"),
          "",
          "Build notes:",
          notes,
        ].join("\n"),
      },
    );
    return reply(
      200,
      "Build received. We'll email you if your project page and badge go live.",
    );
  } catch {
    return unavailable();
  }
}
