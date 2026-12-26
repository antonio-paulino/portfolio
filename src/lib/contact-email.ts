import { singleLine, type ContactMessage } from "@/lib/contact";

/**
 * The email the owner receives from the contact form: a subject, a plain-text version and
 * a small HTML version (pure, tested). Everything the visitor typed is escaped, so nothing
 * of theirs is ever rendered as markup. Owner-facing only, so the copy is in Portuguese.
 * Mail clients ignore CSS variables and classes: the light palette's colours are inline.
 */

export type ContactEmailContext = {
  /** When the message arrived. */
  sentAt: Date;
  /** IANA time zone for the date (the profile's). */
  timeZone: string;
  /** Path of the page it was sent from (`/pt/sobre`), when known. */
  page?: string;
};

const palette = {
  canvas: "#F7F8FA",
  surface: "#FFFFFF",
  line: "#D5DAE1",
  ink: "#0D0F13",
  secondary: "#4A5361",
  accent: "#1D66CC",
};
const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif";
const mono = "ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Menlo, Consolas, monospace";

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const languageOf = (page?: string) => (page?.startsWith("/pt") ? "Português" : page?.startsWith("/en") ? "English" : undefined);

export function buildContactEmail(message: ContactMessage, context: ContactEmailContext) {
  const name = singleLine(message.name);
  const date = new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeStyle: "short", timeZone: context.timeZone }).format(
    context.sentAt,
  );
  const language = languageOf(context.page);
  const subject = `Nova mensagem de ${name} · Portfólio`;
  const replyHref = `mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(`Re: a tua mensagem no portfólio`)}`;

  const details: [string, string][] = [
    ["Nome", escapeHtml(name)],
    ["Email", `<a href="mailto:${escapeHtml(encodeURIComponent(message.email))}" style="color:${palette.accent};text-decoration:none">${escapeHtml(message.email)}</a>`],
    ["Data", escapeHtml(date)],
    ...(context.page ? ([["Página", escapeHtml(context.page)]] as [string, string][]) : []),
    ...(language ? ([["Idioma", language]] as [string, string][]) : []),
  ];

  const text = [
    `Nova mensagem de ${name} pelo formulário de contacto.`,
    "",
    `Nome:   ${name}`,
    `Email:  ${message.email}`,
    `Data:   ${date}`,
    ...(context.page ? [`Página: ${context.page}`] : []),
    "",
    "Mensagem:",
    "",
    message.message,
    "",
    "Responde a este email para responder diretamente.",
  ].join("\n");

  const rows = details
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 16px 6px 0;font:12px/1.5 ${mono};color:${palette.secondary};text-transform:uppercase;letter-spacing:.05em;white-space:nowrap;vertical-align:top">${label}</td>` +
        `<td style="padding:6px 0;font:15px/1.5 ${sans};color:${palette.ink}">${value}</td></tr>`,
    )
    .join("");

  const preview = escapeHtml(singleLine(message.message).slice(0, 120));
  const html = `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${palette.canvas}">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${palette.canvas}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${palette.surface};border:1px solid ${palette.line};border-radius:12px">
<tr><td style="padding:28px 28px 0">
<p style="margin:0 0 8px;font:12px/1.5 ${mono};color:${palette.accent};text-transform:uppercase;letter-spacing:.05em">Portfólio · Contacto</p>
<h1 style="margin:0 0 20px;font:600 22px/1.3 ${sans};color:${palette.ink}">Nova mensagem de ${escapeHtml(name)}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-top:1px solid ${palette.line};padding-top:10px;width:100%">${rows}</table>
</td></tr>
<tr><td style="padding:20px 28px">
<div style="border-left:2px solid ${palette.accent};padding:4px 0 4px 16px;font:15px/1.65 ${sans};color:${palette.ink};white-space:pre-wrap;word-break:break-word">${escapeHtml(message.message)}</div>
</td></tr>
<tr><td style="padding:0 28px 28px">
<a href="${escapeHtml(replyHref)}" style="display:inline-block;padding:9px 18px;border:1px solid ${palette.line};border-radius:999px;font:500 14px/1 ${sans};color:${palette.ink};text-decoration:none">Responder a ${escapeHtml(name)}</a>
</td></tr>
</table>
<p style="margin:16px 0 0;font:12px/1.5 ${sans};color:${palette.secondary}">Enviado pelo formulário de contacto do portfólio. Responder a este email responde a ${escapeHtml(message.email)}.</p>
</td></tr></table>
</body></html>`;

  return { subject, text, html };
}
