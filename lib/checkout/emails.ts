// Branded order emails: HTML plus plain text, light mode, no images to load.
// sendEmail() enforces the test-mode rule: outside live production, mail only
// goes to shipatoms.com addresses, and anything else is redirected to
// hello@shipatoms.com. Without RESEND_API_KEY, mail is logged to the outbox.
import { request } from "../newsletter/transport.mjs";
import {
  RECOVERY_CODE,
  companions,
  editionLabel,
  leadTime,
  money,
  designFor,
  encodeCart,
  type Design,
} from "./catalog";
import { testMode } from "./flags";
import type { CheckoutRecord, CheckoutStore, Order } from "./store";

export const ADMIN_EMAIL = "hello@shipatoms.com";
// Email images must load from the public site, even in previews.
const PUBLIC_IMAGES = "https://shipatoms.com";
const FROM = "ShipAtoms <hello@shipatoms.com>";
const c = {
  mint: "#eef6f1",
  sage: "#2d5a43",
  peach: "#f29e74",
  ink: "#1c2a23",
  muted: "#5b6b62",
  line: "#d4e4da",
  white: "#ffffff",
};
const sans = "'Switzer','Helvetica Neue',Arial,sans-serif";
const mono = "'IBM Plex Mono',Menlo,Consolas,monospace";

export type Email = {
  template: "confirmation" | "shipped" | "admin" | "abandoned";
  to: string[];
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (ch) => "&#" + ch.charCodeAt(0) + ";");

// Three stacked voxels: the ShipAtoms mark, drawn inline.
const mark =
  '<svg width="28" height="28" viewBox="0 0 28 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  '<path d="M14 2l10 5.5v11L14 24 4 18.5v-11z" fill="' + c.sage + '"/>' +
  '<path d="M14 2l10 5.5L14 13 4 7.5z" fill="' + c.peach + '"/>' +
  '<path d="M14 13v11l10-5.5v-11z" fill="#1f4331"/>' +
  '<rect x="12" y="9" width="4" height="4" fill="' + c.mint + '"/></svg>';

// Commercial email needs a postal address. Reuse the newsletter's setting.
function postal() {
  const address = process.env.NEWSLETTER_POSTAL_ADDRESS?.trim();
  return address && address !== "Local preview only" ? " · " + esc(address) : "";
}
function layout(title: string, preheader: string, body: string, footer = "") {
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><title>' + esc(title) + "</title></head>" +
    '<body style="margin:0;padding:0;background:' + c.mint + ";font-family:" + sans + ";color:" + c.ink + '">' +
    '<div style="display:none;max-height:0;overflow:hidden">' + esc(preheader) + "</div>" +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + c.mint +
    ';background-image:linear-gradient(' + c.line + " 1px,transparent 1px),linear-gradient(90deg," + c.line +
    ' 1px,transparent 1px);background-size:24px 24px"><tr><td align="center" style="padding:32px 16px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">' +
    '<tr><td style="padding:0 0 16px"><table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
    '<td style="vertical-align:middle">' + mark + "</td>" +
    '<td style="vertical-align:middle;padding-left:10px;font-family:' + mono +
    ";font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:" + c.sage + '">ShipAtoms PCB Art</td>' +
    "</tr></table></td></tr>" +
    '<tr><td style="background:' + c.white + ";border:1px solid " + c.line +
    ';border-radius:4px;padding:28px 24px">' + body + "</td></tr>" +
    '<tr><td style="padding:16px 4px;font-family:' + mono + ";font-size:11px;line-height:1.6;color:" + c.muted + '">' +
    footer +
    "ShipAtoms" + postal() + " · hello@shipatoms.com</td></tr></table></td></tr></table></body></html>"
  );
}
const h1 = (s: string) =>
  '<h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:' + c.ink + '">' + esc(s) + "</h1>";
const p = (s: string) =>
  '<p style="margin:0 0 14px;font-size:15px;line-height:1.55;color:' + c.ink + '">' + s + "</p>";
const label = (s: string) =>
  '<div style="margin:20px 0 8px;font-family:' + mono + ";font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:" + c.sage + '">' + esc(s) + "</div>";
const button = (href: string, text: string) =>
  '<a href="' + esc(href) + '" style="display:inline-block;background:' + c.sage + ";color:" + c.white +
  ";text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:3px;border-left:4px solid " +
  c.peach + '">' + esc(text) + "</a>";
const code = (s: string) =>
  '<span style="font-family:' + mono + ";background:" + c.mint + ";border:1px dashed " + c.sage +
  ";padding:2px 8px;color:" + c.sage + ';font-weight:600">' + esc(s) + "</span>";

function itemsTable(order: Order, prices = true) {
  const rows = order.items
    .map((item) => {
      const editions = item.editions
        .map((e) => (designFor(e.slug)?.item.name ?? e.slug) + " " + certificate(e.number))
        .join("<br>");
      return (
        '<tr><td style="padding:10px 0;border-top:1px solid ' + c.line + ';font-size:14px;line-height:1.5">' +
        "<strong>" + esc(item.name) + "</strong> × " + item.quantity +
        (editions
          ? '<div style="font-family:' + mono + ";font-size:12px;color:" + c.sage + '">' + editions + "</div>"
          : "") +
        "</td>" +
        (prices
          ? '<td align="right" style="padding:10px 0;border-top:1px solid ' + c.line +
            ";font-family:" + mono + ';font-size:13px;vertical-align:top">' + money(item.totalCents) + "</td>"
          : "") +
        "</tr>"
      );
    })
    .join("");
  const total = (name: string, cents: number, strong = false) =>
    '<tr><td style="padding:4px 0;font-size:13px;color:' + c.muted + '">' + name +
    '</td><td align="right" style="padding:4px 0;font-family:' + mono + ";font-size:13px" +
    (strong ? ";font-weight:700;color:" + c.ink : "") + '">' + money(cents) + "</td></tr>";
  return (
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rows +
    (prices
      ? total("Subtotal", order.amountSubtotal) +
        (order.amountDiscount ? total("Discount" + (order.coupon ? " (" + esc(order.coupon) + ")" : ""), -order.amountDiscount) : "") +
        total("Shipping", order.amountShipping) +
        total("Total", order.amountTotal, true)
      : "") +
    "</table>"
  );
}
function itemsText(order: Order, prices = true) {
  return order.items
    .map(
      (item) =>
        "- " + item.name + " x " + item.quantity +
        (prices ? "  " + money(item.totalCents) : "") +
        item.editions
          .map((e) => "\n    " + (designFor(e.slug)?.item.name ?? e.slug) + " " + certificate(e.number))
          .join(""),
    )
    .join("\n");
}
function address(order: Order) {
  const a = order.shipping;
  if (!a) return "No shipping address";
  return [a.name, a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(" "), a.country]
    .filter(Boolean)
    .join("\n");
}
// The number is on a certificate card in the box, not on the board.
const certificate = (n: number) =>
  n ? "certificate " + editionLabel(n) : "edition cap reached";
const br = (s: string) => esc(s).replace(/\n/g, "<br>");

function crossSell(origin: string, picks: Design[], images = PUBLIC_IMAGES) {
  if (!picks.length) return { html: "", text: "" };
  const cells = picks
    .map(
      (d) =>
        '<td width="33%" style="padding:6px;vertical-align:top"><a href="' + esc(origin + d.href) +
        '" style="text-decoration:none;color:' + c.ink + '"><div style="background:' + c.mint +
        ";border:1px solid " + c.line + ';padding:10px;font-size:13px;line-height:1.4">' +
        '<img src="' + esc(images + d.photo) + '" alt="' + esc(d.name) +
        '" width="140" style="display:block;width:100%;max-width:140px;height:auto;margin:0 auto 8px;border-radius:3px">' +
        "<strong>" +
        esc(d.name) + '</strong><div style="font-family:' + mono + ";font-size:12px;color:" + c.sage + '">' +
        money(d.cents) + "</div></div></a></td>",
    )
    .join("");
  return {
    html:
      label("Pairs well with your order") +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' + cells + "</tr></table>" +
      p("Use " + code(RECOVERY_CODE) + " for 15% off your next order."),
    text:
      "\nPairs well with your order:\n" +
      picks.map((d) => "- " + d.name + " " + money(d.cents) + " " + origin + d.href).join("\n") +
      "\nUse " + RECOVERY_CODE + " for 15% off your next order.\n",
  };
}

// images overrides the public image host, for previews before a deploy.
export function confirmationEmail(order: Order, origin: string, images = PUBLIC_IMAGES): Email {
  const link = origin + "/pcb-art/checkout/success?session_id=" + encodeURIComponent(order.sessionId);
  const sell = crossSell(origin, companions(order.items.flatMap((i) => i.boards)), images);
  const gift = order.gift.enabled
    ? p("Gift order. " + (order.gift.hidePrices ? "The packing slip has no prices. " : "") +
        (order.gift.note ? "Your note: &ldquo;" + esc(order.gift.note) + "&rdquo;" : ""))
    : "";
  const html = layout(
    "Order " + order.id,
    "Order " + order.id + " is in. Your certificate numbers are inside.",
    h1("Thanks, your order is in") +
      p("Order <strong>" + esc(order.id) + "</strong>. Each board is made to order. Allow " +
        leadTime.fabDays + " to make it, then " + leadTime.usTransit + " to reach a US address. " +
        "A numbered edition certificate comes in the box.") +
      label("Your boards") + itemsTable(order) + gift +
      label("Ship to") + p(br(address(order))) +
      '<div style="margin:20px 0">' + button(link, "View your order") + "</div>" + sell.html,
    "Questions? Reply to this email. ",
  );
  const text = [
    "Thanks, your order is in",
    "",
    "Order " + order.id + ". Each board is made to order. Allow " + leadTime.fabDays +
      " to make it, then " + leadTime.usTransit + " to reach a US address. " +
      "A numbered edition certificate comes in the box.",
    "",
    itemsText(order),
    "",
    "Subtotal " + money(order.amountSubtotal) +
      (order.amountDiscount ? " | Discount -" + money(order.amountDiscount) : "") +
      " | Shipping " + money(order.amountShipping) + " | Total " + money(order.amountTotal),
    order.gift.enabled ? "\nGift order." + (order.gift.note ? " Note: " + order.gift.note : "") : "",
    "",
    "Ship to:",
    address(order),
    "",
    "View your order: " + link,
    sell.text,
  ].join("\n");
  return {
    template: "confirmation",
    to: [order.email],
    subject: "Order " + order.id + " is in",
    html,
    text,
  };
}

export function shippedEmail(order: Order, origin: string): Email {
  const s = order.shipment ?? { carrier: "USPS", tracking: "TRACKING", shippedAt: "" };
  const care = [
    "Hold boards by the edges. Skin oil can spot the gold.",
    "Wipe with a dry microfiber cloth. Skip polish and abrasives.",
    "Keep them dry and out of long direct sun.",
  ];
  const html = layout(
    "Order " + order.id + " shipped",
    "Your PCB art is on its way. Tracking " + s.tracking,
    h1("Your boards shipped") +
      p("Order <strong>" + esc(order.id) + "</strong> left our bench.") +
      label("Tracking") +
      p(esc(s.carrier) + " " + code(s.tracking)) +
      label("In the box") + itemsTable(order, false) +
      label("Caring for the gold finish") +
      '<ul style="margin:0 0 14px;padding-left:18px;font-size:14px;line-height:1.6">' +
      care.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
      '<div style="margin:20px 0">' + button(origin + "/pcb-art/marketplace", "See new designs") + "</div>",
    "Questions? Reply to this email. ",
  );
  const text = [
    "Your boards shipped",
    "",
    "Order " + order.id + " left our bench.",
    "Tracking: " + s.carrier + " " + s.tracking,
    "",
    itemsText(order, false),
    "",
    "Caring for the gold finish:",
    ...care.map((x) => "- " + x),
  ].join("\n");
  return { template: "shipped", to: [order.email], subject: "Order " + order.id + " shipped", html, text };
}

export function adminEmail(order: Order, origin: string): Email {
  const files = [
    ...new Set(order.items.flatMap((i) => i.boards)),
  ].map((slug) => {
    const d = designFor(slug);
    return { slug, name: d?.name ?? slug, url: origin + (d?.zip ?? "") };
  });
  const personal = order.items.filter((i) => i.personalization);
  const html = layout(
    "Fulfill " + order.id,
    "New paid order " + order.id + " · " + money(order.amountTotal),
    h1("Fulfill order " + order.id) +
      p(esc(order.customerName || "Customer") + " · " + esc(order.email) + " · " + money(order.amountTotal) +
        " · " + esc(order.shippingChoice)) +
      (order.flags.length
        ? p('<strong style="color:#a4441e">Check: ' + esc(order.flags.join("; ")) + "</strong>")
        : "") +
      label("Ship to") + p(br(address(order))) +
      label("SKUs and certificate numbers") + itemsTable(order) +
      '<p style="margin:6px 0 14px;font-family:' + mono + ';font-size:12px">' +
      order.items.map((i) => esc(i.sku) + " × " + i.quantity).join("<br>") + "</p>" +
      label("Gift") +
      p(order.gift.enabled
        ? "Yes. " + (order.gift.hidePrices ? "Hide prices on the slip. " : "") +
          (order.gift.note ? "Note: &ldquo;" + esc(order.gift.note) + "&rdquo;" : "No note.")
        : "No") +
      label("Personalization") +
      p(personal.length
        ? personal.map((i) => esc(i.name) + ": <strong>" + esc(i.personalization) + "</strong>").join("<br>") +
          "<br>Build each personalized plate in the studio and pass DRC before ordering."
        : "None") +
      label("Gerber files for the fab") +
      p(files.map((f) => esc(f.name) + '<br><a href="' + esc(f.url) + '" style="font-family:' + mono +
        ";font-size:12px;color:" + c.sage + '">' + esc(f.url) + "</a>").join("<br>")) +
      p("Bare boards, 1.6 mm FR-4, ENIG gold, 1 oz copper. Order 5 per design unless the count is higher. Print one numbered certificate card per board.") +
      (order.livemode ? "" : p("<strong>Stripe test mode order. Do not fulfill.</strong>")),
  );
  const text = [
    "Fulfill order " + order.id,
    order.customerName + " | " + order.email + " | " + money(order.amountTotal) + " | " + order.shippingChoice,
    order.flags.length ? "CHECK: " + order.flags.join("; ") : "",
    "",
    "Ship to:",
    address(order),
    "",
    itemsText(order),
    "",
    "SKUs: " + order.items.map((i) => i.sku + " x " + i.quantity).join(", "),
    "Gift: " + (order.gift.enabled ? "yes" + (order.gift.hidePrices ? ", hide prices" : "") + (order.gift.note ? ". Note: " + order.gift.note : "") : "no"),
    "Personalization: " + (personal.length ? personal.map((i) => i.name + ": " + i.personalization).join("; ") : "none"),
    "",
    "Gerbers:",
    ...files.map((f) => "- " + f.name + ": " + f.url),
  ].join("\n");
  return { template: "admin", to: [ADMIN_EMAIL], subject: "Fulfill " + order.id + " · " + money(order.amountTotal), html, text };
}

export function abandonedEmail(record: CheckoutRecord, origin: string): Email {
  const unsubscribe = origin + "/api/checkout/unsubscribe?token=" + encodeURIComponent(record.recovery.token);
  const back = origin + "/pcb-art/marketplace?cart=" + encodeURIComponent(encodeCart(record.lines));
  const names = record.lines.map((l) => l.name + " × " + l.quantity);
  const html = layout(
    "Your cart is saved",
    "You asked us to save your cart. Here it is.",
    h1("Your cart is saved") +
      p("You asked us to send a link if you left checkout. Here is what you picked:") +
      '<ul style="margin:0 0 14px;padding-left:18px;font-size:14px;line-height:1.6">' +
      names.map((n) => "<li>" + esc(n) + "</li>").join("") + "</ul>" +
      p("Subtotal " + money(record.subtotalCents) + ". Use " + code(RECOVERY_CODE) + " for 15% off.") +
      '<div style="margin:20px 0">' + button(back, "Return to your cart") + "</div>" +
      p('<span style="font-size:13px;color:' + c.muted + '">This is the only reminder we send for this cart.</span>'),
    'You opted in at checkout. <a href="' + esc(unsubscribe) + '" style="color:' + c.sage + '">Unsubscribe</a>. ',
  );
  const text = [
    "Your cart is saved",
    "",
    "You asked us to send a link if you left checkout.",
    ...names.map((n) => "- " + n),
    "",
    "Subtotal " + money(record.subtotalCents) + ". Use " + RECOVERY_CODE + " for 15% off.",
    "Return to your cart: " + back,
    "",
    "Unsubscribe: " + unsubscribe,
  ].join("\n");
  return {
    template: "abandoned",
    to: [record.recovery.email],
    subject: "Your PCB art cart is saved",
    html,
    text,
    headers: {
      "List-Unsubscribe": "<" + unsubscribe + ">",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

// Test mode: keep shipatoms.com recipients, send everything else to the inbox.
type Env = Record<string, string | undefined>;
export function safeRecipients(to: string[], env: Env = process.env) {
  if (!testMode(env)) return to;
  const kept = to.filter((x) => /@shipatoms\.com$/i.test(x.trim()));
  return kept.length === to.length ? kept : [...new Set([...kept, ADMIN_EMAIL])];
}

export function idempotencyKey(
  email: Pick<Email, "template">,
  meta: { orderId?: string; sessionId?: string },
) {
  return "pcb-art/" + (meta.orderId || meta.sessionId || "none") + "/" + email.template;
}

export async function sendEmail(
  email: Email,
  store: CheckoutStore,
  meta: { orderId?: string; sessionId?: string } = {},
  env: Env = process.env,
) {
  const to = safeRecipients(email.to, env);
  const key = env.RESEND_API_KEY;
  let delivered: "resend" | "outbox" = "outbox";
  if (key) {
    // Resend drops a repeat of the same key, so a webhook retry never
    // sends the same email twice.
    await request(
      "https://api.resend.com/emails",
      { Authorization: "Bearer " + key, "Idempotency-Key": idempotencyKey(email, meta) },
      "POST",
      {
        from: env.NEWSLETTER_FROM || FROM,
        to,
        reply_to: ADMIN_EMAIL,
        subject: (testMode(env) ? "[Test] " : "") + email.subject,
        html: email.html,
        text: email.text,
        headers: email.headers,
      },
    );
    delivered = "resend";
  }
  await store.logEmail({
    id: crypto.randomUUID(),
    at: new Date().toISOString(),
    template: email.template,
    to,
    subject: email.subject,
    delivered,
    ...meta,
  });
  return { to, delivered };
}
