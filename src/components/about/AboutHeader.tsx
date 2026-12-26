import { PageHeader } from "@/components/ui/PageHeader";
import { TagList } from "@/components/ui/TagList";
import { TextLink } from "@/components/ui/TextLink";
import type { Dictionary } from "@/i18n";
import type { Profile } from "@/lib/profile";

/** Narrower on phones, so the three stay on one line. */
const button = "max-sm:px-3";

/** Name on the left; role, location, languages and the contact links on the right. No portrait. */
export function AboutHeader({ profile, dict }: { profile: Profile; dict: Dictionary }) {
  return (
    <PageHeader
      title={profile.name}
      extra={
        <>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-ink-secondary">
            <p>{profile.location}</p>
            <TagList tags={profile.about.languages} aria-label={dict.about.languages} />
          </div>
          <div className="mt-6 flex flex-wrap gap-1.5 sm:gap-3">
            <TextLink href="#contact" variant="solid" className={button}>
              {dict.about.getInTouch}
            </TextLink>
            <TextLink href={profile.links.github} variant="pill" className={button}>
              {dict.social.github}
            </TextLink>
            <TextLink href={profile.links.linkedin} variant="pill" className={button}>
              {dict.social.linkedin}
            </TextLink>
          </div>
        </>
      }
    >
      {profile.role}
    </PageHeader>
  );
}
