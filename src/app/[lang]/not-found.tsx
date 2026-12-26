import type { Metadata } from "next";
import { StatusPage } from "@/components/ui/StatusPage";
import { TextLink } from "@/components/ui/TextLink";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.status.notFound.metaTitle, robots: { index: false } };
}

export default async function NotFound() {
  const { status } = (await getI18n()).dict;
  return (
    <StatusPage
      code="404"
      title={status.notFound.title}
      description={status.notFound.description}
      actions={
        <TextLink href="/" variant="pill" arrow="back">
          {status.home}
        </TextLink>
      }
    />
  );
}
