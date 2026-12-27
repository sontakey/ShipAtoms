import fs from "node:fs";
import {
  outbox,
  resend,
  database,
  live,
  ready,
  from,
  stateless,
  segment,
  topic,
} from "../../lib/newsletter/transport.mjs";
const args = new Set(process.argv.slice(2));
const { slug, subject, html, text, headers } = JSON.parse(
  fs.readFileSync(".newsletter-issues/draft.json"),
);
const managed = "{{{RESEND_UNSUBSCRIBE_URL}}}";
if (
  !/^field-notes-\d{4}-\d\d-\d\d$/.test(slug) ||
  !html.includes(managed) ||
  !text.includes(managed)
)
  throw Error("Invalid draft");
fs.writeFileSync(".newsletter-issues/preview.html", html);
if (args.has("--send")) {
  if (
    !live ||
    !ready ||
    args.size !== 2 ||
    !args.has("--confirm=" + slug) ||
    html.includes("Local preview only") ||
    !html.includes(process.env.NEWSLETTER_POSTAL_ADDRESS.trim()) ||
    !text.includes(process.env.NEWSLETTER_POSTAL_ADDRESS.trim())
  )
    throw Error("Broadcast blocked");
  // Reserve the weekly slug before contacting the provider. A timeout requires manual reconciliation.
  if (!stateless)
    await database("issues", "POST", { slug, subject, status: "sending" });
  const result = await resend("broadcasts", "POST", {
    name: slug,
    from,
    segment_id: segment,
    topic_id: topic,
    subject,
    html,
    text,
    send: true,
  });
  const { id } = await result.json();
  if (!id) throw Error("Check provider before retrying");
  if (!stateless)
    await database("issues?slug=eq." + slug, "PATCH", {
      status: "submitted",
      broadcast_id: id,
    });
} else if (args.has("--test")) {
  outbox({ to: "reader@example.com", subject, html, text, headers });
  console.log("Mock issue saved");
} else console.log("Dry run", slug, ".newsletter-issues/preview.html");
