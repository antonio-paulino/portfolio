import { profile as rawProfile, type Profile as RawProfile } from "@content";
import { locales, type Locale } from "@/i18n/locales";

/** `{ en: V, pt: V }` → `V`, applied through arrays and nested objects. */
export type Localized<T> = T extends { en: infer V; pt: unknown }
  ? Localized<V>
  : T extends readonly (infer U)[]
    ? Localized<U>[]
    : T extends object
      ? { [K in keyof T]: Localized<T[K]> }
      : T;

export type Profile = Localized<RawProfile> & { mailto: string };

const isPerLocale = (value: object): value is Record<Locale, unknown> =>
  Object.keys(value).length === locales.length && locales.every((locale) => locale in value);

/** Picks the `locale` side of every `{ en, pt }` pair in `value`. */
export function localize<T>(value: T, locale: Locale): Localized<T> {
  if (Array.isArray(value)) return value.map((item) => localize(item, locale)) as Localized<T>;
  if (value !== null && typeof value === "object") {
    if (isPerLocale(value)) return localize(value[locale], locale) as Localized<T>;
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, locale)])) as Localized<T>;
  }
  return value as Localized<T>;
}

const cache = new Map<Locale, Profile>();

/**
 * Identity and page copy from `content/profile.yaml`, in one language. Server-only in
 * practice (it reads Velite output); client components get what they need as props.
 */
export function getProfile(locale: Locale): Profile {
  let profile = cache.get(locale);
  if (!profile) {
    profile = { ...localize(rawProfile, locale), mailto: `mailto:${rawProfile.email}` };
    cache.set(locale, profile);
  }
  return profile;
}

/** Placeholder contact details (example.com email, bare LinkedIn URL) are kept out of JSON-LD. */
export const hasRealEmail = (profile: Profile) => !profile.email.endsWith("@example.com");
export const hasRealLinkedIn = (profile: Profile) => /linkedin\.com\/in\//.test(profile.links.linkedin);
