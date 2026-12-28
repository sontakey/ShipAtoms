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
    "One click gets you the project index and tool guide.",
    "Each week, we’ll show you how to build hardware with AI, from laying out your first board to getting a robot moving.",
    [
      [
        "",
        "Confirm my email",
        confirm,
        "This link expires in 48 hours. If you didn’t sign up, you can ignore this email.",
      ],
    ],
    unsubscribe,
    { heading: "Join Field Notes" },
  );
}

// Review templates only. Account changes still finish on the website.
export function welcomeMail(unsubscribe) {
  return mail(
    "Welcome to Field Notes",
    "Your project index and tool guide are ready.",
    "Looking for your first build? Browse the project index by hardware or license, then use the guide to choose your tools.",
    [
      [
        "",
        "Get the project index (CSV)",
        site + "/api/newsletter/download",
        "",
      ],
      [
        "",
        "Get the tool guide (Markdown)",
        site + "/api/newsletter/download?tools=1",
        "",
      ],
    ],
    unsubscribe,
    { heading: "Welcome to Field Notes" },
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

function artwork(theme) {
  return theme === "light"
    ? '<img class="day" src="' +
        site +
        '/images/newsletter/email-light.jpg" width="600" alt="A little robot beside a mailbox on a circuit board" style="display:block;width:100%;height:auto">'
    : '<!--[if !mso]><!--><img class="night" src="' +
        site +
        '/images/newsletter/email-dark.jpg" width="600" alt="A robot checking the mail" style="display:none;width:100%;height:auto;mso-hide:all"><!--<![endif]-->';
}

export function mail(
  subject,
  preview,
  intro,
  links,
  unsubscribe,
  { heading } = {},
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
.day{display:none!important}.night{display:block!important}
.green{color:#7cff6b!important}.muted{color:#bdcbbf!important}
.action td,.action a{background:#7cff6b!important;color:#000!important}
}
</style></head>
<body style="margin:0;background:#f8faf8">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escape(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td class="outer" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
<table role="presentation" class="paper" width="100%" cellspacing="0" cellpadding="0" align="center" style="max-width:600px;background:#fff;color:#0a0f0a;border:1px solid #dfe7df;border-radius:20px;overflow:hidden;font:17px/1.5 ${sans}">
<tr><td class="pad" style="padding:21px 36px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
<td><a href="${site}" style="color:#15803d"><img class="day" width="139" src="${site}/brand/email-light.png" alt="ShipAtoms" style="display:block">
<!--[if !mso]><!--><img class="night" width="139" src="${site}/brand/email-dark.png" alt="ShipAtoms" style="display:none;mso-hide:all"><!--<![endif]--></a></td>
<td class="green" align="right" style="font:12px ${mono};letter-spacing:1px;color:#15803d">FIELD NOTES</td>
</tr></table></td></tr>
<tr><td>${artwork("light")}${artwork("dark")}</td></tr>
<tr><td class="pad" style="padding:28px 36px 30px">
<h1 style="font:700 38px/1.1 ${sans};letter-spacing:-1px;margin:0 0 14px">${escape(heading || subject)}</h1>
<p style="margin:0 0 22px">${escape(intro)}</p>
${links
  .map(([label, title, url, detail], i) =>
    heading && !i
      ? `<table class="action" role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#15803D" align="center" style="border-radius:12px;mso-padding-alt:14px 24px">
<a href="${escape(url)}" style="display:block;padding:14px 24px;border-radius:12px;background:#15803d;color:#fff;font:700 17px/22px ${sans};text-decoration:none">${escape(title)}</a></td></tr></table>
${detail ? `<p class="muted" style="margin:16px 0 0;color:#526156;font-size:14px">${escape(detail)}</p>` : ""}`
      : `<div style="margin-top:20px;border-top:1px solid #dee6df;padding-top:18px">
${label ? `<div class="muted" style="font:13px ${mono};color:#526156;margin-bottom:6px">${escape(label)}</div>` : ""}
<a class="green" style="font-weight:bold;color:#15803d" href="${escape(url)}">${escape(title)}</a><br>${escape(detail)}</div>`,
  )
  .join("")}
</td></tr>
<tr><td class="pad muted" style="border-top:1px solid #dee6df;padding:20px 36px;color:#526156;font-size:13px">ShipAtoms &middot; ${escape(address)}
${unsubscribe ? `<br><a class="green" style="color:#15803d" href="${escape(unsubscribe)}">Unsubscribe from Field Notes</a>` : ""}</td></tr>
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
