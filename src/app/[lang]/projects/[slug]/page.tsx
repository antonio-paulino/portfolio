import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleFallback, ArticleHeader } from "@/components/article/ArticleHeader";
import { FallbackNote } from "@/components/article/FallbackNote";
import { Pager } from "@/components/article/Pager";
import { ReadingProgress } from "@/components/article/ReadingProgress";
import { ProjectSketch } from "@/components/diagrams/ProjectSketch";
import { ProjectGallery } from "@/components/ProjectGallery";
import { Frame } from "@/components/ui/Frame";
import { drawingPanel, frameInset } from "@/components/ui/frame-styles";
import { TextLink } from "@/components/ui/TextLink";
import { format } from "@/i18n";
import { defaultLocale } from "@/i18n/locales";
import { alternates, getI18n } from "@/i18n/server";
import { fallbackLang } from "@/lib/localized";
import { getPost, tocEntries } from "@/lib/posts";
import { getAdjacentProjects, getProject, getProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";

// Same pattern as /blog/[slug]: known slugs are prerendered, unknown ones 404.
export function generateStaticParams() {
  return getProjects(defaultLocale).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getI18n();
  const project = getProject(slug, locale);
  if (!project) return {};
  return {
    title: project.title,
    alternates: alternates(locale, project.permalink),
    description: project.summary.text,
    openGraph: { type: "article", title: project.title, description: project.summary.text, tags: project.tags },
  };
}

export default function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  return (
    <Frame>
      <Suspense fallback={<ArticleFallback />}>
        <CaseStudy params={params} />
      </Suspense>
    </Frame>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/[lang]/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const { locale, dict } = await getI18n();
  const project = getProject(slug, locale);
  if (!project) notFound();

  const writeUp = project.blogSlug ? getPost(project.blogSlug, locale) : undefined;
  const { work, blog } = dict;
  const lang = fallbackLang(project, locale);

  return (
    <>
      <ReadingProgress />
      <article lang={lang} className="divide-y divide-line">
        <ArticleHeader
          back={{ href: "/projects", label: work.back }}
          title={project.title}
          summary={project.summary.tokens}
          tags={project.tags}
          meta={
            <>
              <p>{work.caseStudy}</p>
              <p>{format(blog.readingTime, { minutes: project.readingTime })}</p>
              {lang && <FallbackNote lang={lang} locale={locale} t={dict} />}
            </>
          }
          actions={
            (writeUp || project.repoUrl) && (
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                {writeUp && <TextLink href={writeUp.permalink}>{format(work.writeUpTitled, { title: writeUp.title })}</TextLink>}
                {project.repoUrl && <TextLink href={project.repoUrl}>{work.source}</TextLink>}
              </div>
            )
          }
        />
        {project.gallery.length > 0 ? (
          <ProjectGallery title={project.title} slides={project.gallery} priority />
        ) : (
          // No slides yet: the project's own drawing, the one that led here.
          <div className={cn("py-6 md:py-10", frameInset, drawingPanel)}>
            <div className="mx-auto max-w-lg">
              <ProjectSketch slug={project.slug} intro />
            </div>
          </div>
        )}
        <ArticleBody code={project.body} toc={tocEntries(project)} tocLabel={blog.onThisPage} />
        <Pager
          label={work.moreProjects}
          {...getAdjacentProjects(project.slug, getProjects(locale))}
          previousLabel={work.previousProject}
          nextLabel={work.nextProject}
        />
      </article>
    </>
  );
}
