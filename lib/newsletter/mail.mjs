const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function mail(
  subject,
  preview,
  intro,
  links,
  unsubscribe,
  { confirmation = false } = {},
) {
  const address =
    process.env.NEWSLETTER_POSTAL_ADDRESS?.trim() || "Local preview only";
  const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(subject)}</title></head>
<body style="background:#eef2ee;margin:0;padding:24px 12px;color:#161e18;font:17px/1.55 Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${escape(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" align="center" style="max-width:600px;background:white">
<tr><td style="padding:24px;background:#050505;color:#7cff6b;font:bold 20px monospace">SHIPATOMS / FIELD NOTES</td></tr>
<tr><td style="padding:26px"><h1 style="font-size:30px;line-height:1.1;margin:0">${escape(subject)}</h1><p>${escape(intro)}</p>
${links
  .map(
    ([label, title, url, detail]) =>
      `<div style="padding:16px 0;border-top:1px solid #d6ded7"><div style="font:13px monospace;color:#49604e;margin-bottom:8px">${escape(label)}</div>${
        confirmation
          ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:12px 0 18px"><tr>
<td align="center" bgcolor="#7cff6b" style="border-radius:6px;mso-padding-alt:15px 22px">
<a href="${escape(url)}" style="display:inline-block;padding:15px 22px;border-radius:6px;background-color:#7cff6b;color:#050505;font:bold 17px/22px Arial,sans-serif;text-decoration:none;mso-padding-alt:0">${escape(title)}</a>
</td></tr></table>`
          : `<a style="font-weight:bold;color:#145c24" href="${escape(url)}">${escape(title)}</a><br>`
      }${escape(detail)}</div>`,
  )
  .join("")}
</td></tr><tr><td style="background:#e0e9e1;padding:24px;color:#354739;font-size:14px">ShipAtoms / ${escape(address)}<br><a style="color:#145c24" href="${escape(unsubscribe)}">Unsubscribe from Field Notes</a></td></tr></table></body></html>`;
  return {
    subject,
    html,
    text: [
      subject,
      intro,
      ...links.map(([label, title, url, detail]) =>
        [label, title, url, detail].join("\n"),
      ),
      address,
      "Unsubscribe: " + unsubscribe,
    ].join("\n\n"),
    headers: {
      "List-Unsubscribe": "<" + unsubscribe + ">",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
