/**
 * Cloudflare Turnstile, server side: checks the token the widget put in the form
 * (`cf-turnstile-response`) with Cloudflare's siteverify API. Server-only (secret key).
 *
 * Without TURNSTILE_SECRET_KEY the check is off and every submit passes it, so the form
 * keeps working (honeypot, fill time and rate limit only) until the keys are set.
 * Tokens are single-use and expire after 5 minutes; the form resets the widget after
 * each attempt.
 */
export const TURNSTILE_FIELD = "cf-turnstile-response";

export const turnstileEnabled = () => Boolean(process.env.TURNSTILE_SECRET_KEY);

export async function verifyTurnstile(token: string, ip: string | undefined): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  // Real tokens are well under 2 KB; anything empty or longer is not worth a request.
  if (!token || token.length > 2048) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    const result = (await response.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!result.success) console.warn(`[contact] Turnstile rejected: ${(result["error-codes"] ?? []).join(", ")}`);
    return result.success === true;
  } catch (error) {
    console.error("[contact] Turnstile verification failed", error instanceof Error ? error.message : error);
    return false;
  }
}
