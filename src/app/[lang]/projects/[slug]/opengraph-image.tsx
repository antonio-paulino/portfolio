import { notFound } from "next/navigation";
import { defaultLocale, format, getDictionary, isLocale } from "@/i18n";
import { clip, ogContentType, ogImage, ogSize } from "@/lib/og";
import { getProfile } from "@/lib/profile";
import { getProject, getProjects } from "@/lib/projects";

// `alt` is a static export, so it cannot follow the route's language: it uses the default one.
export const alt = format(getDictionary(defaultLocale).og.projectAlt, { name: getProfile(defaultLocale).name });
export const size = ogSize;
export const contentType = ogContentType;

// One prerendered card per project (Cache Components: no `dynamicParams`).
export function generateStaticParams() {
  return getProjects(defaultLocale).map((project) => ({ slug: project.slug }));
}

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const project = getProject(slug, locale);
  if (!project) notFound();

  return ogImage({
    locale,
    eyebrow: getDictionary(locale).og.work,
    title: project.title,
    description: clip(project.summary.text),
    tags: project.tags,
  });
}
