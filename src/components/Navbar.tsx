import { CommandButton } from "@/components/nav/CommandButton";
import { LanguageSwitcher } from "@/components/nav/LanguageSwitcher";
import { LocalClock } from "@/components/nav/LocalClock";
import { MobileMenu, MobileSearchButton } from "@/components/nav/MobileMenu";
import { MobileMenuButton } from "@/components/nav/MobileMenuButton";
import { NavPill } from "@/components/NavPill";
import { ThemeChoice } from "@/components/theme/ThemeChoice";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { format } from "@/i18n";
import { getI18n } from "@/i18n/server";
import { monoLabel } from "@/components/ui/label";

/**
 * Desktop (md+): fixed top bar, floating pill centred, in tiers so it never overflows:
 * md: pill · EN/PT, theme, ⌘K; lg adds the location and the clock; xl the social icons
 * (below xl they are in ⌘K and on /about).
 * Mobile: no top bar at all; only the pill, docked at the bottom, whose last button opens the
 * "more" panel: language, theme, search (the ⌘K palette) and the social links.
 *
 * Rendered by the root layout, outside template.tsx's transformed wrapper. The pill's
 * highlight is positioned relative to the pill itself (see useNavHighlight), so page
 * scroll never affects its horizontal slide.
 * Every route has generateStaticParams, so `usePathname` resolves while prerendering and the
 * pill and language links need no Suspense (no fallback HTML, no streamed swap).
 */
const label = monoLabel;
/** Bigger touch targets for EN · PT inside the panel. */
const languageSize = "text-sm [&_a]:inline-block [&_a]:px-2 [&_a]:py-1.5 [&_span[aria-current]]:inline-block [&_span[aria-current]]:px-2";

export async function Navbar() {
  const { dict, profile } = await getI18n();
  // `{time}` stays a placeholder: the clock fills it in on the client.
  const clockLabel = format(dict.topBar.localTime, { location: profile.location });
  const more = <MobileMenuButton label={dict.topBar.more} />;
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 hidden md:block">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-(--page-tone) to-transparent"
        />
        {/* Equal side columns keep the pill on the page's centre line; each tier fits its width. */}
        <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 px-6 py-3">
          <p className="hidden truncate font-mono text-xs text-ink-secondary lg:block">{profile.location}</p>
          <div className="col-start-2">
            <NavPill variant="top" />
          </div>
          <div className="col-start-3 flex items-center justify-self-end gap-3">
            <LanguageSwitcher />
            <LocalClock
              timeZone={profile.timeZone}
              label={clockLabel}
              className="hidden font-mono text-xs text-ink-secondary lg:inline"
            />
            <ThemeToggle />
            <CommandButton />
            <div className="hidden xl:block">
              <SocialLinks />
            </div>
          </div>
        </div>
      </header>

      <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 pb-[env(safe-area-inset-bottom)] md:hidden">
          <NavPill variant="bottom" trailing={more} />
      </div>

      <MobileMenu label={dict.topBar.more}>
        <div className="divide-y divide-line">
          <MobileSearchButton />
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <p className={label}>{dict.language.label}</p>
            <LanguageSwitcher className={languageSize} />
          </div>
          <div className="flex flex-col gap-3 px-4 py-4">
            <p className={label}>{dict.theme.label}</p>
            <ThemeChoice />
          </div>
          <SocialLinks className="justify-center px-4 py-3" />
        </div>
      </MobileMenu>
    </>
  );
}
