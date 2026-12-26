import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import { DrawOnce } from "@/components/motion/DrawOnce";
import { NewYearGreeting } from "@/components/new-year/NewYearGreeting";
import { Signature } from "@/components/ui/Signature";
import { TextLink } from "@/components/ui/TextLink";
import { getI18n } from "@/i18n/server";

/** Short phones have no room for the cue between the buttons and the dock: the hero fills the screen alone. */
const shortPhone = {
  section: "max-md:[@media(max-height:740px)]:pb-26",
  cue: "max-md:[@media(max-height:740px)]:hidden",
};

/**
 * The first screen of the home page, alone: title, signature, subtitle and two buttons,
 * centred in the viewport. The negative margin takes back the layout's top padding, so
 * the section starts at the very top; its own padding keeps it clear of the top bar
 * and the mobile dock. A quiet link at the bottom says there is more.
 */
export async function HomeHero() {
  const { dict, profile } = await getI18n();
  const { title, subtitle } = profile.home;
  return (
    <section
      className={`relative -mt-8 flex min-h-svh flex-col items-center justify-center px-6 pt-8 pb-46 text-center md:-mt-28 md:py-24 ${shortPhone.section}`}
    >
      {/* `em` width: the title always breaks into two lines and the signature ends where it does. */}
      <div className="relative flex max-w-[7.4em] flex-col text-[min(2.75rem,11vw)] md:text-[clamp(2.75rem,6.6vw,5.75rem)]">
        <h1 className="leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-ink-primary">{title}</h1>
        {/* Drawn on with CSS, once per visit. */}
        <DrawOnce>
          <Signature variant="handwritten" animated decorative className="signature-ink mt-5 w-44 self-end md:w-60" />
        </DrawOnce>
        <NewYearGreeting timeZone={profile.timeZone} t={dict.home.newYear} />
      </div>
      <p className="mt-7 max-w-160 text-[1.0625rem] leading-relaxed text-balance text-ink-secondary md:mt-9 md:text-[1.1875rem]">
        {subtitle}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <TextLink href="/projects" variant="solid">
          {dict.home.viewWork}
        </TextLink>
        <TextLink href="/about" variant="pill">
          {dict.home.aboutMe}
        </TextLink>
      </div>
      <a
        href="#featured-title"
        className={`absolute bottom-25 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 rounded-lg px-4 py-2 text-sm whitespace-nowrap text-ink-secondary transition-colors hover:text-ink-primary md:bottom-6 ${shortPhone.cue}`}
      >
        {dict.home.seeMore}
        <KeyboardArrowDown aria-hidden="true" sx={{ fontSize: 20 }} />
      </a>
    </section>
  );
}
