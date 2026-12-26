import type { Metadata } from "next";
import { AboutHeader } from "@/components/about/AboutHeader";
import { ContactForm } from "@/components/about/ContactForm";
import { CvList } from "@/components/about/CvList";
import { FocusList } from "@/components/about/FocusList";
import { Frame, FrameSection } from "@/components/ui/Frame";
import { TextLink } from "@/components/ui/TextLink";
import { alternates, getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict, profile } = await getI18n();
  return { title: dict.nav.about, description: profile.about.description, alternates: alternates(locale, "/about") };
}

const text = "max-w-168 text-[1.0625rem] leading-[1.75] text-pretty text-ink-secondary md:text-lg md:leading-[1.75]";

export default async function AboutPage() {
  const { locale, dict, profile } = await getI18n();
  const { about } = profile;
  const { sections, travel } = dict.about;

  return (
    <Frame>
      <AboutHeader profile={profile} dict={dict} />

      <FrameSection id="introduction" title={sections.introduction}>
        <div>
          <p className="max-w-[21em] text-[clamp(1.5rem,2.6vw,2rem)] leading-[1.3] font-medium tracking-[-0.02em] text-pretty text-ink-primary">
            {about.opening}
          </p>
          <div className={`mt-6 space-y-5 ${text}`}>
            {about.introduction.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {/* The one way into the personal /travel page from the site itself (plus ⌘K). */}
          <TextLink href="/travel" className="mt-6 text-base">
            {travel}
          </TextLink>
        </div>
      </FrameSection>

      <FrameSection id="focus" title={sections.focus} wide>
        <FocusList focus={about.focus} technologies={about.technologies} />
      </FrameSection>

      <FrameSection id="studies" title={sections.studies}>
        <CvList entries={about.studies} locale={locale} dict={dict} />
      </FrameSection>

      {about.activities.length > 0 && (
        <FrameSection id="activities" title={sections.activities}>
          <CvList entries={about.activities} locale={locale} dict={dict} />
        </FrameSection>
      )}

      <FrameSection id="contact" title={sections.contact}>
        <div className="max-w-168">
          <p className={text}>{about.contact}</p>
          <TextLink href={profile.mailto} className="mt-5 text-base">
            {profile.email}
          </TextLink>
          <ContactForm t={dict.contactForm} />
        </div>
      </FrameSection>
    </Frame>
  );
}
