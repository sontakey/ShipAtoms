const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const site = "https://shipatoms.com";
const mono = "'IBM Plex Mono',Consolas,'Courier New',monospace";
const sans = "Switzer,'Helvetica Neue',Arial,sans-serif";

export function confirmationMail(confirm, unsubscribe) {
  return mail(
    "Confirm your email for Field Notes",
    "One step left to get our weekly roundup of open hardware projects, build guides and hacks.",
    "Confirm your email and we’ll send you a weekly selection of open hardware projects, build guides and useful hacks.",
    [
      [
        "",
        "Confirm my email",
        confirm,
        "This link expires in 48 hours. If you didn’t sign up, you can ignore this email.",
      ],
    ],
    unsubscribe,
    { heading: "You’re almost in.", benefits: true },
  );
}

export function welcomeMail(unsubscribe, share = "", referred = false) {
  return mail(
    "Welcome to Field Notes",
    "Your project index and tool guide are ready.",
    "Looking for your first build? Browse the project index by hardware or license, then use the guide to choose your tools.",
    [
      ["", "Field Notes Build-Guide Pack", site + "/newsletter/pack", referred ? "A friend shared Field Notes with you. Start with the board matrix and flashing checklist." : "Use the board matrix, flashing checklist and starter repositories."],
      ...(share ? [["", "Share Field Notes", share, share]] : []),
      ["", "Project index (CSV)", site + "/api/newsletter/download", ""],
      [
        "",
        "Tool guide (Markdown)",
        site + "/api/newsletter/download?tools=1",
        "",
      ],
    ],
    unsubscribe,
    { heading: "Welcome to Field Notes", benefits: true },
  );
}

export function unsubscribedMail() {
  return mail(
    "You’re unsubscribed",
    "Field Notes emails have stopped.",
    "We’ve stopped sending Field Notes to this address. You can still read every issue in the archive.",
    [["", "Read the archive", site + "/newsletter/archive", ""]],
    null,
    { heading: "You’re unsubscribed" },
  );
}

const description =
  "ShipAtoms teaches you how to build hardware and physical AI with open projects and hands-on guides.";
const archive = site + "/newsletter/archive";
const topics = [
  ["Open hardware projects", "See how a voice assistant fits on an ESP32."],
  ["Build guides and hacks", "Catch a wiring mistake before you solder."],
  ["Tools and resources", "Check a pinout or size a 3D-printed part."],
];

function benefitsPanel() {
  return `<table role="presentation" width="100%" class="mint" cellspacing="0" cellpadding="0" style="margin-top:26px;background:#eff7f0;border-radius:16px">
<tr><td colspan="2" class="green" style="padding:20px 20px 2px;font:12px ${mono};letter-spacing:1px;color:#15803d">INSIDE FIELD NOTES</td></tr>
${topics
  .map(
    ([title, detail], i) => `<tr>
<td valign="top" class="green" width="24" style="padding:16px 8px 0 20px;color:#15803d;font:13px/20px ${mono}">0${i + 1}</td>
<td style="padding:14px 16px ${i === 2 ? 22 : 0}px 0;font:16px/1.35 ${sans}"><strong>${title}</strong><br><span class="muted" style="font-size:14px;color:#46594b">${detail}</span></td></tr>`,
  )
  .join("")}
</table>`;
}

const artwork = `<img class="muted" src="${site}/images/newsletter/email-mailbox.jpg" width="526" alt="A little robot checking the mail" style="display:block;width:100%;height:auto;border-radius:16px;color:#526156;font:14px/24px ${sans};text-align:center">`;

function story([label, title, url, detail, photo], lead) {
  const link = escape(url);
  return `<div class="rule" style="margin-top:24px;border-top:1px solid #dee6df;padding-top:22px">
<div class="green" style="font:12px ${mono};letter-spacing:1px;color:#15803d;margin-bottom:12px">${escape(label)}</div>
${
  photo
    ? `<a href="${link}"><img width="528" src="${site}/images/newsletter/${escape(photo.file)}" alt="${escape(photo.alt)}" style="display:block;border-radius:14px;width:100%;height:auto;font:14px/24px ${sans};color:#526156"></a>
${photo.file.startsWith("blog-") ? '<div style="height:14px"></div>' : `<div class="muted" style="margin:8px 0 14px;font:12px/1.4 ${mono};color:#526156">${escape(photo.alt)}</div>`}`
    : ""
}
<a class="ink" style="font:700 ${lead ? 26 : 22}px/1.15 ${sans};letter-spacing:-.45px;color:#0a0f0a;text-decoration:none" href="${link}">${escape(title)}</a>
<p class="muted" style="font-size:16px;color:#46594b;margin:8px 0 0">${escape(detail)}</p></div>`;
}

export function mail(
  subject,
  preview,
  intro,
  links,
  unsubscribe,
  { heading, benefits = false } = {},
) {
  const address =
    process.env.NEWSLETTER_POSTAL_ADDRESS?.trim() || "Local preview only";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>${escape(subject)}</title>
<style>
@font-face{font-family:Switzer;src:url(${site}/fonts/switzer-400.woff2)}
@font-face{font-family:Switzer;font-weight:700;src:url(${site}/fonts/switzer-700.woff2)}
@font-face{font-family:'IBM Plex Mono';src:url(${site}/fonts/field-mono.woff2)}
@media(max-width:620px){
.outer{padding:12px!important}.pad{padding-left:22px!important;padding-right:22px!important}
h1{font-size:32px!important}.action a{display:block!important}.action{width:100%!important}
}
@media(prefers-color-scheme:dark){
body,.outer,.paper{background:#000!important;color:#f8faf8!important;border-color:#26332a!important}
.rule{border-color:#223328!important}.mint{background:#0d1c13!important}.ink{color:#f8faf8!important}.day{display:none!important}.night{display:block!important}.night.mark{display:inline-block!important}
.green{color:#7cff6b!important}.muted{color:#bdcbbf!important}
.action td,.action a{background:#7cff6b!important;color:#000!important}
}
</style></head>
<body style="margin:0;background:#f8faf8">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td class="outer" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
<table role="presentation" class="paper" width="100%" cellspacing="0" cellpadding="0" align="center" style="max-width:600px;background:#fff;color:#0a0f0a;border:1px solid #dfe7df;border-radius:20px;overflow:hidden;font:17px/1.5 ${sans}">
<tr><td class="pad" style="padding:24px 36px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
<td><a class="ink" href="${site}" style="font:700 23px/28px ${sans};letter-spacing:-1px;text-decoration:none;color:#0a0f0a"><img class="day" width="28" height="28" src="${site}/brand/email-light.png?v=b1" alt="" style="vertical-align:middle;margin-right:7px"><!--[if !mso]><!--><img class="night mark" width="28" height="28" src="${site}/brand/email-dark.png?v=b1" alt="" style="display:none;vertical-align:middle;margin-right:7px;mso-hide:all"><!--<![endif]--><span style="vertical-align:middle">ShipAtoms</span></a></td>
<td class="green" align="right" style="font:12px ${mono};letter-spacing:1px;color:#15803d">FIELD NOTES</td>
</tr></table></td></tr>
<tr><td class="pad" style="padding:${heading ? 0 : 10}px 36px 30px">
${heading ? `<div class="feature"><div class="illustration">${artwork}</div><div class="message" style="padding-top:24px">` : ""}
<h1 style="font:700 38px/1.1 ${sans};letter-spacing:-1px;margin:0 0 14px">${escape(heading || "This week in AI hardware")}</h1>
<p style="margin:0 0 22px">${escape(intro)}</p>
${links
  .map(([label, title, url, detail, photo], i) =>
    !heading
      ? story([label, title, url, detail, photo], i === 0)
      : !i
        ? `<table class="action" role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#15803D" align="center" style="border-radius:12px;mso-padding-alt:14px 24px">
<a href="${escape(url)}" style="display:block;padding:14px 24px;border-radius:12px;background:#15803d;color:#fff;font:700 17px/22px ${sans};text-decoration:none">${escape(title)}</a></td></tr></table>
`
        : `<div class="rule" style="margin-top:20px;border-top:1px solid #dee6df;padding-top:18px">
${label ? `<div class="muted" style="font:13px ${mono};color:#526156;margin-bottom:6px">${escape(label)}</div>` : ""}
<a class="green" style="font-weight:bold;color:#15803d" href="${escape(url)}">${escape(title)}</a><br>${escape(detail)}</div>`,
  )
  .join("")}
${heading ? "</div></div>" : ""}
${heading && links[0]?.[3] ? `<p class="muted" style="margin:20px 0 0;color:#526156;font-size:14px">${escape(links[0][3])}</p>` : ""}
${benefits ? benefitsPanel() : ""}
</td></tr>
<tr><td class="pad muted rule" style="border-top:1px solid #dee6df;padding:24px 36px 28px;color:#526156;font:14px/1.55 ${sans}">
<a class="ink" href="${site}" style="font-weight:700;color:#0a0f0a;text-decoration:none">ShipAtoms</a> &nbsp; &middot; &nbsp; <a class="green" style="color:#15803d" href="${archive}">Field Notes archive</a>
<p style="margin:10px 0 14px">${description}</p>
<span style="font-size:13px">${escape(address)}</span>
${unsubscribe ? `<br><a class="green" style="font-size:13px;color:#15803d" href="${escape(unsubscribe)}">Unsubscribe from Field Notes</a>` : ""}</td></tr>
</table><!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
  return {
    subject,
    html,
    text: [
      subject,
      intro,
      ...links.map(([label, title, url, detail]) =>
        [label, title, url, detail].filter(Boolean).join("\n"),
      ),
      ...(benefits ? topics.map((row) => row.join(" — ")) : []),
      description,
      site,
      archive,
      address,
      ...(unsubscribe ? ["Unsubscribe: " + unsubscribe] : []),
    ].join("\n\n"),
    headers: unsubscribe
      ? {
          "List-Unsubscribe": "<" + unsubscribe + ">",
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : {},
  };
}
