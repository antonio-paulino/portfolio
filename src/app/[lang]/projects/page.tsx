import type { Metadata } from "next";
import { FadeIn } from "@/components/motion/FadeIn";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { Frame } from "@/components/ui/Frame";
import { PageHeader } from "@/components/ui/PageHeader";
import { alternates, getI18n } from "@/i18n/server";
import { getProjects } from "@/lib/projects";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict, profile } = await getI18n();
  return { title: dict.nav.work, description: profile.work.description, alternates: alternates(locale, "/projects") };
}

/** Every project in order, one row each, split by the frame's rules. */
export default async function ProjectsPage() {
  const { locale, dict, profile } = await getI18n();
  return (
    <Frame>
      <PageHeader title={dict.nav.work}>{profile.work.intro}</PageHeader>
      {getProjects(locale).map((project, i) =>
        // The first two can be above the fold: no entrance, so they paint immediately.
        i < 2 ? (
          <ProjectShowcase key={project.slug} project={project} />
        ) : (
          <FadeIn key={project.slug}>
            <ProjectShowcase project={project} />
          </FadeIn>
        ),
      )}
    </Frame>
  );
}
