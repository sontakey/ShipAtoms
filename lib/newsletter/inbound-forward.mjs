// Forwards mail received at *@shipatoms.com through Resend receiving to Sameer's Gmail.
// Only messages addressed to shipatoms.com are forwarded; other domains on the same
// Resend account (for example chatppg.com) are ignored. Never replies to the sender.

export const FORWARD_TO = "sontakey@gmail.com";
export const FORWARD_FROM = "ShipAtoms Inbox <hello@shipatoms.com>";
const DOMAIN = "shipatoms.com";

function addresses(value) {
  if (!value) return [];
  const list = Array.isArray(value) ? value : [value];
  return list
    .map((v) => (typeof v === "string" ? v : v && v.email ? String(v.email) : ""))
    .filter(Boolean);
}

export function addressedToShipatoms(email) {
  const all = [
    ...addresses(email.to),
    ...addresses(email.cc),
    ...addresses(email.bcc),
    ...addresses(email.received_for),
  ];
  return all.some((a) => {
    const m = a.toLowerCase().match(/@([^>\s]+)/);
    return m ? m[1] === DOMAIN : false;
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildForward(email) {
  const to = [...addresses(email.to), ...addresses(email.received_for)]
    .filter((a, i, arr) => arr.indexOf(a) === i)
    .join(", ");
  const sender = typeof email.from === "string" ? email.from : "";
  const subject = email.subject || "(no subject)";
  const attachments = Array.isArray(email.attachments) ? email.attachments : [];
  const lines = [
    "Forwarded from " + (to || DOMAIN),
    "From: " + sender,
    "Subject: " + subject,
    "Received: " + (email.created_at || ""),
  ];
  if (attachments.length)
    lines.push(
      "Attachments (open in the Resend dashboard, Emails, Received): " +
        attachments.map((a) => a.filename || "file").join(", "),
    );
  const header = lines.join("\n") + "\n\n";
  const payload = {
    from: FORWARD_FROM,
    to: [FORWARD_TO],
    subject: "[" + (to || DOMAIN) + "] " + subject,
    text: header + (email.text || "(no plain-text body)"),
  };
  if (email.html)
    payload.html =
      '<pre style="font:13px monospace;white-space:pre-wrap">' +
      escapeHtml(header) +
      "</pre>" +
      email.html;
  const replyTo = addresses(email.reply_to)[0] || sender;
  if (replyTo) payload.reply_to = replyTo;
  return payload;
}

async function resend(path, init = {}) {
  const res = await fetch("https://api.resend.com" + path, {
    ...init,
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error("Resend " + path + " failed: " + res.status);
  return res.json();
}

// Returns "forwarded", "skipped", or throws so the webhook can ask for a retry.
export async function forwardReceived(emailId) {
  if (!emailId || !process.env.RESEND_API_KEY) throw Error("forward not configured");
  const email = await resend("/emails/receiving/" + encodeURIComponent(emailId));
  if (!addressedToShipatoms(email)) return "skipped";
  await resend("/emails", {
    method: "POST",
    headers: { "Idempotency-Key": "shipatoms-forward-" + emailId },
    body: JSON.stringify(buildForward(email)),
  });
  return "forwarded";
}
