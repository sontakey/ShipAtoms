import { isAdmin } from "@/lib/checkout/admin";
import {
  abandonedEmail,
  adminEmail,
  confirmationEmail,
  shippedEmail,
} from "@/lib/checkout/emails";
import { requestOrigin } from "@/lib/checkout/server";
import { sampleCheckout, sampleOrder } from "@/lib/checkout/samples";

export const dynamic = "force-dynamic";

// Renders one email with sample data. Open outside production, or with the
// admin bearer token in production. ?format=text shows the plain version.
export async function GET(req: Request) {
  if (process.env.VERCEL_ENV === "production" && !isAdmin(req))
    return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const origin = requestOrigin(req);
  const template = url.searchParams.get("template") || "confirmation";
  const email =
    template === "shipped"
      ? shippedEmail(sampleOrder(), origin, origin)
      : template === "admin"
        ? adminEmail(sampleOrder(), origin, origin)
        : template === "abandoned"
          ? abandonedEmail(sampleCheckout(), origin, origin)
          : template === "confirmation"
            ? confirmationEmail(sampleOrder(), origin, origin)
            : undefined;
  if (!email) return new Response("Unknown template", { status: 400 });
  const text = url.searchParams.get("format") === "text";
  return new Response(text ? email.text : email.html, {
    headers: {
      "content-type": (text ? "text/plain" : "text/html") + "; charset=utf-8",
      "x-robots-tag": "noindex",
      "x-email-subject": email.subject,
    },
  });
}
