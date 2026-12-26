import { notFound } from "next/navigation";
import { defaultLocale, getDictionary, isLocale, locales } from "@/i18n";
import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { getProfile } from "@/lib/profile";

// `alt` is a static export, so it cannot follow the route's language: it uses the default one.
export const alt = getProfile(defaultLocale).travel.description;
export const size = ogSize;
export const contentType = ogContentType;

// One prerendered card per language (image routes do not inherit the layout's params).
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: locale } = await params;
  if (!isLocale(locale)) notFound();
  const { travel } = getProfile(locale);
  return ogImage({
    locale,
    eyebrow: getDictionary(locale).travel.trips.heading,
    title: travel.title,
    description: travel.intro,
  });
}
