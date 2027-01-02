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
  productFor,
  type Design,
} from "./catalog";
import { testMode } from "./flags";
import type { CheckoutRecord, CheckoutStore, Order } from "./store";

export const ADMIN_EMAIL = "hello@shipatoms.com";
// Email images must load from the public site, even in previews.
const PUBLIC_IMAGES = "https://shipatoms.com";
const FROM = "ShipAtoms <hello@shipatoms.com>";
// Site tokens (app/tokens.css) and the newsletter email (lib/newsletter/mail.mjs).
const c = {
  void: "#f8faf8",
  card: "#ffffff",
  border: "#dfe7df",
  line: "#dce6df",
  mist: "#edf5f0",
  ink: "#13241f",
  dim: "#475d56",
  green: "#116447",
  apricot: "#e79c72",
};
const sans = "Switzer,Arial,Helvetica,sans-serif";
// A short 3:1 crop of the Field Notes mailbox robot, so the order shows sooner.
const BANNER = "email-order-banner-v2.jpg";
const mono = "'IBM Plex Mono',Menlo,Consolas,monospace";
// Image host for this render. Templates set it; previews point it at the
// local server before a deploy.
let host = PUBLIC_IMAGES;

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

// Commercial email needs a postal address. Reuse the newsletter's setting.
function postal() {
  const address = process.env.NEWSLETTER_POSTAL_ADDRESS?.trim();
  return address && address !== "Local preview only" ? " · " + esc(address) : "";
}
// Same frame as the Field Notes email: web fonts with safe fallbacks, a
// 600 px white card with a 20 px radius, the header lockup as a PNG, and an
// optional voxel illustration from public/images/newsletter.
function layout(
  title: string,
  preheader: string,
  body: string,
  { footer = "", art = "" }: { footer?: string; art?: string } = {},
) {
  const illustration = art
    ? '<tr><td class="pad" style="padding:0 36px 6px"><img src="' + host + "/images/newsletter/" + art +
      '" width="528" height="176" alt="A little robot checking the mail" style="display:block;width:100%;height:auto;border-radius:16px;font:14px/24px ' +
      sans + ";color:" + c.dim + '"></td></tr>'
    : "";
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="color-scheme" content="light"><title>' + esc(title) + "</title><style>" +
    "@font-face{font-family:Switzer;src:url(" + PUBLIC_IMAGES + "/fonts/switzer-400.woff2)}" +
    "@font-face{font-family:Switzer;font-weight:700;src:url(" + PUBLIC_IMAGES + "/fonts/switzer-700.woff2)}" +
    "@font-face{font-family:'IBM Plex Mono';src:url(" + PUBLIC_IMAGES + "/fonts/field-mono.woff2)}" +
    "@media(max-width:620px){.outer{padding:12px!important}.pad{padding-left:22px!important;padding-right:22px!important}" +
    "h1{font-size:28px!important}.stack{display:block!important;width:100%!important;box-sizing:border-box}" +
    ".stack+.stack{padding-top:12px!important}.action,.action a{display:block!important;width:100%!important;box-sizing:border-box}}" +
    "</style></head>" +
    '<body style="margin:0;background:' + c.void + '">' +
    '<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">' + esc(preheader) + "</div>" +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:' + c.void +
    '"><tr><td class="outer" align="center" style="padding:32px 12px">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:' + c.card +
    ";color:" + c.ink + ";border:1px solid " + c.border + ";border-radius:20px;overflow:hidden;font:16px/1.55 " + sans + '">' +
    '<tr><td class="pad" style="padding:24px 36px 18px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>' +
    '<td><a href="' + PUBLIC_IMAGES + '" style="text-decoration:none"><img src="' + host +
    '/brand/email-lockup.png" width="175" height="38" alt="ShipAtoms" style="display:block;border:0;font:700 22px ' + sans +
    ";color:" + c.ink + '"></a></td>' +
    '<td align="right" style="font:12px ' + mono + ";letter-spacing:1px;color:" + c.green + '">PCB ART</td>' +
    "</tr></table></td></tr>" + illustration +
    '<tr><td class="pad" style="padding:22px 36px 30px">' + body + "</td></tr>" +
    '<tr><td class="pad" style="padding:18px 36px 24px;border-top:1px solid ' + c.line + ";font:12px/1.6 " + mono +
    ";color:" + c.dim + '">' + footer + "ShipAtoms" + postal() + " · hello@shipatoms.com</td></tr>" +
    "</table></td></tr></table></body></html>"
  );
}
const h1 = (s: string) =>
  '<h1 style="margin:0 0 12px;font:700 32px/1.12 ' + sans + ";letter-spacing:-0.5px;color:" + c.ink + '">' + esc(s) + "</h1>";
const p = (s: string) =>
  '<p style="margin:0 0 16px;font:16px/1.55 ' + sans + ";color:" + c.ink + '">' + s + "</p>";
const label = (s: string) =>
  '<div style="margin:26px 0 8px;font:12px ' + mono + ";letter-spacing:1px;text-transform:uppercase;color:" + c.green + '">' + esc(s) + "</div>";
const button = (href: string, text: string) =>
  '<table class="action" role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0 6px"><tr><td bgcolor="' + c.green +
  '" align="center" style="border-radius:12px"><a href="' + esc(href) + '" style="display:block;padding:14px 24px;border-radius:12px;background:' +
  c.green + ";color:#ffffff;font:700 16px/22px " + sans + ';text-decoration:none">' + esc(text) + "</a></td></tr></table>";
const code = (s: string) =>
  '<span style="font:600 14px ' + mono + ";background:" + c.mist + ";border:1px dashed " + c.green +
  ";padding:2px 8px;color:" + c.green + '">' + esc(s) + "</span>";
// A straight left rule marks a highlighted block, like the site's active nav.
const note = (s: string) =>
  '<div style="margin:18px 0;padding:12px 16px;background:' + c.mist + ";border-left:3px solid " + c.green +
  ";font:15px/1.5 " + sans + ";color:" + c.ink + '">' + s + "</div>";

function thumbFor(sku: string) {
  const product = productFor(sku);
  const slug =
    product?.type === "design" ? product.design.slug : product?.type === "bundle" ? product.bundle.components[0] : undefined;
  const d = slug ? designFor(slug) : undefined;
  return d ? host + d.photo : "";
}

function itemsTable(order: Order, prices = true) {
  const rows = order.items
    .map((item) => {
      const editions = item.editions
        .map((e) => esc(designFor(e.slug)?.item.name ?? e.slug) + " " + certificate(e.number))
        .join("<br>");
      const thumb = thumbFor(item.sku);
      return (
        '<tr><td width="64" style="padding:12px 12px 12px 0;border-top:1px solid ' + c.line + ';vertical-align:top">' +
        (thumb
          ? '<img src="' + esc(thumb) + '" width="56" height="56" alt="" style="display:block;border-radius:8px;background:#101614">'
          : "") +
        '</td><td style="padding:12px 0;border-top:1px solid ' + c.line + ";font:15px/1.45 " + sans + ';vertical-align:top">' +
        "<strong>" + esc(item.name) + "</strong>&nbsp;×&nbsp;" + item.quantity +
        (editions ? '<div style="margin-top:4px;font:12px/1.6 ' + mono + ";color:" + c.green + '">' + editions + "</div>" : "") +
        "</td>" +
        (prices
          ? '<td align="right" style="padding:12px 0 12px 12px;border-top:1px solid ' + c.line + ";font:14px " + mono +
            ';vertical-align:top;white-space:nowrap">' + money(item.totalCents) + "</td>"
          : "") +
        "</tr>"
      );
    })
    .join("");
  const total = (name: string, cents: number, strong = false) =>
    '<tr><td></td><td style="padding:4px 0;font:14px ' + sans + ";color:" + (strong ? c.ink : c.dim) + (strong ? ";font-weight:700" : "") +
    '">' + name + '</td><td align="right" style="padding:4px 0;font:14px ' + mono + (strong ? ";font-weight:700" : "") +
    '">' + money(cents) + "</td></tr>";
  return (
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rows +
    (prices
      ? '<tr><td colspan="3" style="border-top:1px solid ' + c.line + ';padding-top:8px"></td></tr>' +
        total("Subtotal", order.amountSubtotal) +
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
          .map((e) => "\n    " + (designFor(e.slug)?.item.name ?? e.slug) + " " + certificateText(e.number))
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
  n ? 'certificate <span style="white-space:nowrap">' + editionLabel(n) + "</span>" : "edition cap reached";
const certificateText = (n: number) =>
  n ? "certificate " + editionLabel(n) : "edition cap reached";
const br = (s: string) => esc(s).replace(/\n/g, "<br>");

function crossSell(origin: string, picks: Design[]) {
  if (!picks.length) return { html: "", text: "" };
  const cells = picks
    .map(
      (d) =>
        '<td class="stack" width="33%" style="padding:0 6px;vertical-align:top"><a href="' + esc(origin + d.href) +
        '" style="display:block;text-decoration:none;color:' + c.ink + ";background:" + c.mist + ";border:1px solid " + c.line +
        ';border-radius:12px;padding:12px;font:14px/1.4 ' + sans + '">' +
        '<img src="' + esc(host + d.photo) + '" width="150" alt="' + esc(d.name) +
        '" style="display:block;width:100%;max-width:150px;height:auto;margin:0 auto 10px;border-radius:8px">' +
        "<strong>" + esc(d.name) + '</strong><div style="font:13px ' + mono + ";color:" + c.green + '">' + money(d.cents) +
        "</div></a></td>",
    )
    .join("");
  return {
    html:
      label("Pairs well with your order") +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 -6px"><tr>' + cells + "</tr></table>" +
      p('<span style="display:block;margin-top:14px">Use ' + code(RECOVERY_CODE) + " for 15% off your next order.</span>"),
    text:
      "\nPairs well with your order:\n" +
      picks.map((d) => "- " + d.name + " " + money(d.cents) + " " + origin + d.href).join("\n") +
      "\nUse " + RECOVERY_CODE + " for 15% off your next order.\n",
  };
}

// images overrides the public image host, for previews before a deploy.
export function confirmationEmail(order: Order, origin: string, images = PUBLIC_IMAGES): Email {
  host = images;
  const link = origin + "/pcb-art/checkout/success?session_id=" + encodeURIComponent(order.sessionId);
  const sell = crossSell(origin, companions(order.items.flatMap((i) => i.boards)));
  const gift = order.gift.enabled
    ? note("Gift order. " + (order.gift.hidePrices ? "The packing slip has no prices. " : "") +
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
      button(link, "View your order") + sell.html,
    { footer: "Questions? Reply to this email.<br>", art: BANNER },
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

export function shippedEmail(order: Order, origin: string, images = PUBLIC_IMAGES): Email {
  host = images;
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
      '<ul style="margin:0 0 14px;padding-left:18px;font:15px/1.6 ' + sans + '">' +
      care.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" +
      button(origin + "/pcb-art/marketplace", "See new designs"),
    { footer: "Questions? Reply to this email.<br>", art: BANNER },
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

export function adminEmail(order: Order, origin: string, images = PUBLIC_IMAGES): Email {
  host = images;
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
      (order.livemode ? "" : note("<strong>Stripe test mode order. Do not fulfill.</strong>")) +
      p(esc(order.customerName || "Customer") + " · " + esc(order.email) + " · " + money(order.amountTotal) +
        " · " + esc(order.shippingChoice)) +
      (order.flags.length ? note("<strong>Check:</strong> " + esc(order.flags.join("; "))) : "") +
      label("Ship to") + p(br(address(order))) +
      label("Boards and certificate numbers") + itemsTable(order) +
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
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
      files.map((f) =>
        '<tr><td style="padding:8px 0;border-top:1px solid ' + c.line + ";font:15px " + sans + '">' + esc(f.name) +
        '</td><td align="right" style="padding:8px 0;border-top:1px solid ' + c.line + '"><a href="' + esc(f.url) +
        '" style="font:600 14px ' + sans + ";color:" + c.green + ';white-space:nowrap">Download Gerbers</a></td></tr>').join("") +
      "</table>" +
      '<div style="height:12px;line-height:12px;font-size:12px">&nbsp;</div>' +
      note("Fab spec: bare boards, 1.6 mm FR-4, ENIG gold, 1 oz copper. Order 5 per design unless the count is higher. Print one numbered certificate card per board."),
    { art: BANNER },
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

export function abandonedEmail(record: CheckoutRecord, origin: string, images = PUBLIC_IMAGES): Email {
  host = images;
  const unsubscribe = origin + "/api/checkout/unsubscribe?token=" + encodeURIComponent(record.recovery.token);
  const back = origin + "/pcb-art/marketplace?cart=" + encodeURIComponent(encodeCart(record.lines));
  const names = record.lines.map((l) => l.name + " × " + l.quantity);
  const html = layout(
    "Your cart is saved",
    "You asked us to save your cart. Here it is.",
    h1("Your cart is saved") +
      p("You asked us to send a link if you left checkout. Here is what you picked:") +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px">' +
      record.lines.map((l) => {
        const thumb = thumbFor(l.sku);
        return '<tr><td width="64" style="padding:10px 12px 10px 0;border-top:1px solid ' + c.line + '">' +
          (thumb ? '<img src="' + esc(thumb) + '" width="56" height="56" alt="" style="display:block;border-radius:8px;background:#101614">' : "") +
          '</td><td style="padding:10px 0;border-top:1px solid ' + c.line + ";font:15px " + sans + '"><strong>' + esc(l.name) +
          "</strong>&nbsp;×&nbsp;" + l.quantity + '</td><td align="right" style="padding:10px 0 10px 16px;border-top:1px solid ' + c.line +
          ";font:14px " + mono + ';white-space:nowrap;width:1%">' + money(l.totalCents) + "</td></tr>";
      }).join("") + "</table>" +
      p("Subtotal " + money(record.subtotalCents) + ". Use " + code(RECOVERY_CODE) + " for 15% off.") +
      '<div style="margin:20px 0">' + button(back, "Return to your cart") + "</div>" +
      p('<span style="font-size:13px;color:' + c.dim + '">This is the only reminder we send for this cart.</span>'),
    {
      footer: 'You opted in at checkout. <a href="' + esc(unsubscribe) + '" style="color:' + c.green + '">Unsubscribe</a>.<br>',
      art: BANNER,
    },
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
