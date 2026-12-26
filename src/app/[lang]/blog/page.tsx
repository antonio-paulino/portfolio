import type { Metadata } from "next";
import { BlogIndex } from "@/components/BlogIndex";
import { Frame } from "@/components/ui/Frame";
import { PageHeader } from "@/components/ui/PageHeader";
import { alternates, getI18n } from "@/i18n/server";
import { getPosts, toListItem } from "@/lib/posts";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict, profile } = await getI18n();
  return { title: dict.nav.blog, description: profile.blog.description, alternates: alternates(locale, "/blog") };
}

export default async function BlogPage() {
  const { locale, dict, profile } = await getI18n();
  return (
    <Frame>
      <PageHeader title={dict.nav.blog}>{profile.blog.intro}</PageHeader>
      <BlogIndex items={getPosts(locale).map((post) => toListItem(post, locale))} />
    </Frame>
  );
}
