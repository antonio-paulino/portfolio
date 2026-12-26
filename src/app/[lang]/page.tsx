import type { Metadata } from "next";
import { FeaturedProject } from "@/components/home/FeaturedProject";
import { HomeHero } from "@/components/home/HomeHero";
import { HomePosts } from "@/components/home/HomePosts";
import { ProjectGrid } from "@/components/home/ProjectGrid";
import { alternates, getI18n, getLocale } from "@/i18n/server";
import { getPosts } from "@/lib/posts";
import { getProjects } from "@/lib/projects";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternates(await getLocale(), "/") };
}

/** The hero fills the first screen; everything else sits in one hairline frame below it. */
export default async function HomePage() {
  const { locale, profile } = await getI18n();
  const { featured } = profile.home;
  const projects = getProjects(locale);
  const main = projects.find((project) => project.slug === featured.project);

  return (
    <>
      <HomeHero />
      <div className="md:px-10">
        <div className="mx-auto max-w-300 divide-y divide-line border-t border-line md:border-x">
          {main && <FeaturedProject project={main} summary={featured.summary} />}
          <ProjectGrid projects={projects.filter((project) => project !== main).slice(0, 6)} />
          <HomePosts posts={getPosts(locale).slice(0, 3)} />
        </div>
      </div>
    </>
  );
}
