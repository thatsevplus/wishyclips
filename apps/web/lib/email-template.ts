/**
 * Our mails: links after a purchase, and two reminders on New Year's Eve. Same structure as the Rangeviewr mails
 * (logo + wordmark, title, text, pill button, hairline footer), as plain table HTML.
 */

const C = { foreground: "#0A0D0D", border: "#e3e4e6", muted: "#8e9096", body: "#2f3033", footer: "#a1a1aa" };
const FONT = "'Inter', -apple-system, 'Segoe UI', system-ui, Helvetica, Arial, sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (html: string) => `<p style="margin:16px 0;font-size:15px;line-height:24px;color:${C.body};">${html}</p>`;
const muted = (html: string) => `<p style="margin:16px 0;font-size:14px;line-height:22px;color:${C.muted};">${html}</p>`;
const button = (href: string, label: string, background = C.foreground, color = "#ffffff") =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:12px 0;border-collapse:separate;"><tr><td style="background:${background};border-radius:999px;">` +
  `<a href="${esc(href)}" style="display:inline-block;padding:11px 20px;font-size:14px;font-weight:500;line-height:20px;color:${color};text-decoration:none;">${esc(label)}</a>` +
  `</td></tr></table>`;

function layout({ appUrl, preview, body, reason }: { appUrl: string; preview: string; body: string; reason: string }) {
  // Mail clients can only load the logo from a public address.
  const logo = appUrl.startsWith("https://")
    ? `<td valign="middle" style="padding:0 8px 0 0;"><img src="${esc(appUrl)}/logo.png" alt="" width="32" height="32" style="display:block;width:32px;height:32px;"></td>`
    : "";
  return `<!doctype html>
<html lang="en" style="background:#ffffff;">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>wishyclips</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:${FONT};color:${C.foreground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:100%;max-width:520px;">
<tr><td style="padding:40px;font-family:${FONT};text-align:left;">
<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:36px;border-collapse:collapse;"><tr>${logo}
<td valign="middle" style="padding:0;font-size:15px;font-weight:500;line-height:20px;color:${C.foreground};">wishyclips</td>
</tr></table>
${body}
<hr style="margin:32px 0;border:none;border-top:1px solid ${C.border};">
<p style="margin:0;font-size:13px;line-height:20px;color:${C.footer};"><a href="${esc(appUrl)}" style="color:${C.footer};text-decoration:none;">wishyclips</a></p>
<p style="margin:4px 0 0;font-size:13px;line-height:20px;color:${C.footer};">${esc(reason)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

export interface OrderEmailInput {
  /** Who the videos are from: the buyer. */
  name: string;
  videos: { label: string; url: string }[];
  /** Date the links stop working, already formatted. */
  until: string;
  /** Paid videos that could not be generated. */
  failed: number;
  appUrl: string;
}

export function orderEmail({ name, videos, until, failed, appUrl }: OrderEmailInput) {
  const many = videos.length > 1;
  const subject = many ? "Your New Year videos are ready 🍾" : "Your New Year video is ready 🍾";
  const hello = name.trim() ? `Hey ${name.trim()},` : "Hey,";
  const thanks = "Thanks for your purchase.";
  const intro = `Here is the link of the ${many ? "videos" : "video"} you created for your loved ones.`;
  const signoff = "Happy New Year from the Wishy Team. 🍾";
  const note = `${many ? "The links work" : "The link works"} for 30 days, until ${until}. Download ${many ? "any videos" : "the video"} you want to keep.`;
  const failedNote = failed ? `${failed} video(s) could not be generated. Reply to this email and we will fix it.` : "";
  const html = layout({
    appUrl,
    preview: intro,
    reason: "You’re receiving this because you bought a video on wishyclips.",
    body: `${text(esc(hello))}
${text(`${thanks}<br>${intro}`)}
<div style="margin:24px 0;">${videos.map((v) => button(v.url, v.label)).join("")}</div>
${muted(esc(note))}
${failedNote ? muted(esc(failedNote)) : ""}
${text(signoff)}`,
  });

  const plain = [hello, "", thanks, intro, "", ...videos.map((v) => `${v.label}: ${v.url}`), "", note, ...(failedNote ? [failedNote] : []), "", signoff].join("\n");

  return { subject, html, text: plain };
}

export interface ReminderEmailInput {
  name: string;
  /** "final" is the one 10 minutes before midnight. */
  kind: "early" | "final";
  videos: { label: string; url: string; whatsapp: string }[];
  orderUrl: string;
  appUrl: string;
}

export function reminderEmail({ name, kind, videos, orderUrl, appUrl }: ReminderEmailInput) {
  const subject = kind === "early" ? "2 hours to midnight: your wish is ready 🎆" : "10 minutes to midnight: send your wish now 🍾";
  const hello = name.trim() ? `Hey ${name.trim()},` : "Hey,";
  const intro =
    kind === "early"
      ? "Midnight is about 2 hours away. Schedule your wish in WhatsApp now, or wait for our last reminder."
      : "It's almost midnight. Tap the button, pick who it's for and send it from your WhatsApp.";
  const tip = "To schedule it: open WhatsApp with the button, press and hold Send, then pick January 1 at 00:00 (if your WhatsApp offers it).";
  const signoff = "Happy New Year from the Wishy Team. 🍾";

  const html = layout({
    appUrl,
    preview: intro,
    reason: "You asked for midnight reminders for your wishyclips order. You can turn them off on your order page.",
    body: `${text(esc(hello))}
${text(esc(intro))}
<div style="margin:24px 0;">${videos
      .map(
        (v) =>
          `${button(v.whatsapp, `Send on WhatsApp${videos.length > 1 ? `: ${v.label}` : ""}`, "#25D366", "#04061a")}` +
          `<p style="margin:0 0 16px;font-size:13px;line-height:20px;"><a href="${esc(v.url)}" style="color:${C.muted};">Watch ${esc(v.label)}</a></p>`,
      )
      .join("")}</div>
${kind === "early" ? muted(esc(tip)) : ""}
${muted(`<a href="${esc(orderUrl)}" style="color:${C.muted};">Your order page</a>`)}
${text(signoff)}`,
  });

  const plain = [
    hello, "", intro, "",
    ...videos.flatMap((v) => [`${v.label}: ${v.url}`, `Send on WhatsApp: ${v.whatsapp}`, ""]),
    ...(kind === "early" ? [tip, ""] : []),
    `Your order page (turn reminders off there): ${orderUrl}`, "", signoff,
  ].join("\n");

  return { subject, html, text: plain };
}
