/**
 * Contact form input, validated on the server (the form's `required`/`maxLength` only
 * help the visitor). Pure: no network, no Next APIs, unit-tested.
 */

export const contactLimits = { name: 100, email: 200, message: 5000, minMessage: 10 } as const;

/** Faster than this between the page render and the submit is a bot. */
export const MIN_FILL_MS = 3000;

export type ContactMessage = { name: string; email: string; message: string };
export type ContactField = keyof ContactMessage;

export type ContactCheck =
  | { ok: true; message: ContactMessage }
  /** `spam`: honeypot filled or submitted too fast. The visitor is told it was sent. */
  | { ok: false; spam: true }
  | { ok: false; spam: false; errors: ContactField[] };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// Deliberately simple: something@something.tld, no spaces. The real check is the reply.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkContact(form: { get(name: string): unknown }, now: number): ContactCheck {
  // `website` is a hidden honeypot field. `startedAt` is set by the browser once the form
  // hydrates; it is empty without JavaScript, and then only the honeypot applies (a real
  // visitor must never lose a message to a timing check).
  if (text(form.get("website")) !== "") return { ok: false, spam: true };
  const started = text(form.get("startedAt"));
  if (started !== "") {
    const startedAt = Number(started);
    if (!Number.isFinite(startedAt) || now - startedAt < MIN_FILL_MS) return { ok: false, spam: true };
  }

  const name = text(form.get("name"));
  const email = text(form.get("email"));
  const message = text(form.get("message"));

  const errors: ContactField[] = [];
  if (!name || name.length > contactLimits.name) errors.push("name");
  if (email.length > contactLimits.email || !emailPattern.test(email)) errors.push("email");
  if (message.length < contactLimits.minMessage || message.length > contactLimits.message) errors.push("message");
  if (errors.length > 0) return { ok: false, spam: false, errors };

  return { ok: true, message: { name, email, message } };
}

/** One line, so a name can never add headers or lines to the email subject. */
export const singleLine = (value: string) => value.replace(/[\r\n\t]+/g, " ").trim();

/**
 * Fixed-window limiter, in memory: at most `max` hits per key per `windowMs`. On
 * serverless it is per instance, so it slows a flood down rather than stopping it.
 */
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (key: string, now: number): boolean => {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    const entry = hits.get(key);
    if (!entry) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count++;
    return entry.count <= max;
  };
}
