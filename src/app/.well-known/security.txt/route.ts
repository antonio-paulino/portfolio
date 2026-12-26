import { absoluteUrl } from "@/config/site";
import { defaultLocale } from "@/i18n/locales";
import { getProfile } from "@/lib/profile";

/**
 * RFC 9116 `security.txt`: where to report a vulnerability. Prerendered (no request data).
 * `Expires` is required and must be in the future: the end of the year after the build
 * (`BUILD_YEAR`, set in next.config.ts), so each yearly deploy renews it.
 */
export function GET() {
  const { mailto } = getProfile(defaultLocale);
  const expires = `${Number(process.env.BUILD_YEAR) + 1}-12-31T23:59:59.000Z`;
  const body = [
    `Contact: ${mailto}`,
    `Expires: ${expires}`,
    "Preferred-Languages: en, pt",
    `Canonical: ${absoluteUrl("/.well-known/security.txt")}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
