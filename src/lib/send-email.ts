import type { ContactMessage } from "@/lib/contact";
import { buildContactEmail, type ContactEmailContext } from "@/lib/contact-email";

/**
 * Sends a contact message through Resend's HTTP API (plain `fetch`, no SDK). Server-only:
 * it reads secrets from the environment. The body comes from `buildContactEmail()` (HTML
 * with everything the visitor typed escaped, plus a plain-text version); their address
 * goes in `reply_to`, so "Reply" answers them.
 *
 * - RESEND_API_KEY: required. Without it nothing is sent and this returns false.
 * - CONTACT_TO_EMAIL: where messages arrive (defaults to the profile's email). With
 *   Resend's test sender it must be the address of the Resend account.
 * - CONTACT_FROM_EMAIL: the sender, from a domain verified in Resend. Until there is one,
 *   Resend's shared `onboarding@resend.dev` is used.
 */
export async function sendContactEmail(
  message: ContactMessage,
  fallbackTo: string,
  context: ContactEmailContext,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set; message not sent");
    return false;
  }
  const to = process.env.CONTACT_TO_EMAIL || fallbackTo;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>";
  const { subject, text, html } = buildContactEmail(message, context);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: message.email,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) console.error(`[contact] Resend answered ${response.status}`);
    return response.ok;
  } catch (error) {
    console.error("[contact] Resend request failed", error instanceof Error ? error.message : error);
    return false;
  }
}
