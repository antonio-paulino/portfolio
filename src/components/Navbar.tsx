import type { ReactNode } from "react";
import { CommandButton } from "@/components/nav/CommandButton";
import { floating } from "@/components/nav/floating";
import { LanguageSwitcher } from "@/components/nav/LanguageSwitcher";
import { LocalClock } from "@/components/nav/LocalClock";
import { MobileMenu, MobileSearchButton } from "@/components/nav/MobileMenu";
import { MobileMenuButton } from "@/components/nav/MobileMenuButton";
import { NavPill } from "@/components/NavPill";
import { ThemeChoice } from "@/components/theme/ThemeChoice";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { GlassLens } from "@/components/ui/GlassLens";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { format } from "@/i18n";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/**
 * From md up, three pieces of glass float over the top of every page: the name, the navigation pill on
 * the page's centre line, and the tools, in tiers so they never push the pill (md: search,
 * EN / PT, theme; xl adds the clock and the social icons, which are also in ⌘K and on /about).
 * On phones there is no top bar: the pill is docked at the bottom like an app's tab bar, and
 * its last tab opens the menu: search (the ⌘K palette), language, theme and the social links.
 *
 * Rendered by the root layout, outside template.tsx's transformed wrapper. The pill's
 * highlight is positioned relative to the pill itself (see useNavHighlight), so page
 * scroll never affects its horizontal slide.
 * Every route has generateStaticParams, so `usePathname` resolves while prerendering and the
 * pill and language links need no Suspense (no fallback HTML, no streamed swap).
 */
export async function Navbar() {
  const { dict, profile } = await getI18n();
  // `{time}` stays a placeholder: the clock fills it in on the client.
  const clockLabel = format(dict.topBar.localTime, { location: profile.location });
  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 max-md:hidden">
        {/* The page fades under the pieces, lightly: the glass needs something behind it. */}
        <div aria-hidden="true" className="page-fade absolute inset-x-0 top-0 h-22" />
        {/* Equal side columns keep the pill centred; the edges line up with the frame's content. */}
        <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 px-6 pt-3 *:pointer-events-auto">
          <Link href="/" className={cn(floating, "-ms-4 h-11.5 w-fit px-4 text-lg font-semibold tracking-[-0.03em] whitespace-nowrap text-ink-primary")}>
            <GlassLens />
            {profile.name}
          </Link>
          <NavPill variant="top" />
          <div className={cn(floating, "gap-0.5 justify-self-end p-1.5")}>
            <GlassLens />
            <LocalClock timeZone={profile.timeZone} label={clockLabel} className="px-1.5 text-[13px] text-ink-primary/80 max-xl:hidden" />
            <CommandButton />
            <LanguageSwitcher />
            <ThemeToggle />
            <SocialLinks className="gap-0 max-xl:hidden" />
          </div>
        </div>
      </header>

      {/* And under the dock. */}
      <div
        aria-hidden="true"
        data-from="bottom"
        className="page-fade pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[calc(7rem+env(safe-area-inset-bottom))] md:hidden"
      />
      <div className="fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-sm md:hidden">
        <NavPill variant="bottom" trailing={<MobileMenuButton label={dict.topBar.menu} />} />
      </div>

      <MobileMenu label={dict.topBar.more}>
        <div className="divide-y divide-line">
          <MobileSearchButton />
          <MenuRow label={dict.language.label}>
            <LanguageSwitcher size="lg" />
          </MenuRow>
          <MenuRow label={dict.theme.label}>
            <ThemeChoice />
          </MenuRow>
          <SocialLinks className="justify-around p-2 [&_a]:size-11" />
        </div>
      </MobileMenu>
    </>
  );
}

function MenuRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}
