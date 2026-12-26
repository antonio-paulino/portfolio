"use server";

import { headers } from "next/headers";
import { defaultLocale } from "@/i18n/locales";
import { checkContact, createRateLimiter, type ContactField } from "@/lib/contact";
import { getProfile } from "@/lib/profile";
import { sendContactEmail } from "@/lib/send-email";
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile";

/** What the visitor typed, sent back when the message did not go, so the form keeps it. */
type Values = { name: string; email: string; message: string };

export type ContactState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; errors: ContactField[]; values: Values }
  /** The Turnstile check is missing, expired or failed: the visitor confirms again. */
  | { status: "challenge"; values: Values }
  | { status: "limited"; values: Values }
  | { status: "failed"; values: Values };

const valuesOf = (form: FormData): Values => {
  const get = (key: string) => String(form.get(key) ?? "").slice(0, 5000);
  return { name: get("name"), email: get("email"), message: get("message") };
};

/** The path of the page the form was sent from (`/pt/sobre`), never its query or host. */
const pagePath = (referer: string | null) => {
  try {
    return referer ? new URL(referer).pathname.slice(0, 200) : undefined;
  } catch {
    return undefined;
  }
};

/** Five messages per address per hour (per server instance). */
const allow = createRateLimiter(5, 60 * 60 * 1000);

/**
 * The /about contact form's Server Action. Order: field checks and bot traps (spam gets a
 * fake "sent", so a bot learns nothing), then Cloudflare Turnstile (when its secret is
 * set; then the form needs JavaScript), then the per-IP rate limit, then the email.
 */
export async function sendMessage(_previous: ContactState, form: FormData): Promise<ContactState> {
  const now = Date.now();
  const check = checkContact(form, now);
  if (!check.ok) {
    return check.spam ? { status: "sent" } : { status: "invalid", errors: check.errors, values: valuesOf(form) };
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  if (!(await verifyTurnstile(String(form.get(TURNSTILE_FIELD) ?? ""), ip))) {
    return { status: "challenge", values: valuesOf(form) };
  }
  if (!allow(ip ?? "unknown", now)) return { status: "limited", values: valuesOf(form) };

  const profile = getProfile(defaultLocale);
  const sent = await sendContactEmail(check.message, profile.email, {
    sentAt: new Date(now),
    timeZone: profile.timeZone,
    page: pagePath(requestHeaders.get("referer")),
  });
  return sent ? { status: "sent" } : { status: "failed", values: valuesOf(form) };
}
