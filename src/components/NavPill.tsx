"use client";

import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { usePathname } from "next/navigation";
import AutoStoriesOutlined from "@mui/icons-material/AutoStoriesOutlined";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import type { SvgIconComponent } from "@mui/icons-material";
import type { ReactNode } from "react";
import { useNavHighlight } from "@/components/nav/useNavHighlight";
import { navigation, type NavHref } from "@/config/site";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { splitLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

type Variant = "top" | "bottom";
type Active = { href: NavHref; exact: boolean } | null;

const icons: Record<NavHref, SvgIconComponent> = {
  "/": HomeOutlined,
  "/about": PersonOutlined,
  "/projects": GridViewOutlined,
  "/blog": AutoStoriesOutlined,
};

const highlightStyle = "pointer-events-none absolute rounded-full border border-accent-interactive/40 bg-accent-primary/30";

/**
 * `/blog` stays active on `/blog/[slug]` and `/projects` on `/projects/[slug]`; `/aboutx` matches
 * nothing. The language prefix is ignored: `/pt/blog` → Blog.
 */
export function activeRoute(pathname: string): Active {
  const bare = splitLocale(pathname).path;
  const path = bare.length > 1 ? bare.replace(/\/+$/, "") : bare;
  if (path === "/") return { href: "/", exact: true };
  const item = navigation.find(({ href }) => path === href || path.startsWith(`${href}/`));
  return item ? { href: item.href, exact: path === item.href } : null;
}

type PillProps = {
  variant: Variant;
  /** After the links, behind a thin rule: the mobile dock's "more" button. */
  trailing?: ReactNode;
};

/**
 * Floating pill with a sliding active highlight. Reads the pathname, which every route
 * resolves while prerendering, so the active link is already in the static HTML.
 */
export function NavPill(props: PillProps) {
  const pathname = usePathname() ?? "";
  return <NavPillLinks {...props} active={activeRoute(pathname)} />;
}

/** Pill markup — also used as the Suspense fallback (no active state). */
export function NavPillLinks({ variant, active = null, trailing }: PillProps & { active?: Active }) {
  const bottom = variant === "bottom";
  const { listRef, highlightRef, registerLink } = useNavHighlight(active?.href ?? null);
  const { nav } = useDictionary();
  const links = [
    { href: "/" as NavHref, label: nav.home, iconOnly: true },
    ...navigation.map((item) => ({ href: item.href, label: nav[item.key], iconOnly: bottom })),
  ];

  return (
    <nav
      aria-label={nav.label}
      className={cn(
        "flex items-center rounded-full border px-1.5 py-1 backdrop-blur-md",
        bottom
          ? "border-line-strong bg-surface/90 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.8)]"
          : "border-line bg-surface/80 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)]",
      )}
    >
      {/* Positioned wrapper: the links' offsetLeft is measured against it. */}
      <div ref={listRef} className="group/list relative">
        {/* Sliding highlight: hidden until measured on the client. */}
        <span ref={highlightRef} aria-hidden="true" className={cn(highlightStyle, "inset-y-0 left-0 hidden group-data-measured/list:block")} />
        <ul className="flex items-center gap-1">
        {links.map((link, index) => (
          <li key={link.href} className="flex items-center gap-1">
            <PillLink
              ref={registerLink(link.href)}
              href={link.href}
              label={link.label}
              iconOnly={link.iconOnly}
              current={active?.href === link.href ? (active.exact ? "page" : "true") : undefined}
            />
            {index === 0 && <span aria-hidden="true" className="mx-1 h-5 w-px bg-ink-secondary/20" />}
          </li>
        ))}
        </ul>
      </div>
      {trailing && (
        <>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-ink-secondary/20" />
          {trailing}
        </>
      )}
    </nav>
  );
}

type PillLinkProps = {
  ref: (element: HTMLAnchorElement | null) => void;
  href: NavHref;
  label: string;
  iconOnly: boolean;
  /** `page` on the exact route, `true` on a section parent (e.g. Blog while reading a post). */
  current: "page" | "true" | undefined;
};

function PillLink({ ref, href, label, iconOnly, current }: PillLinkProps) {
  const Icon = icons[href];
  const active = current !== undefined;
  return (
    <Link
      ref={ref}
      href={href}
      aria-label={label}
      aria-current={current}
      className={cn(
        "press relative flex h-9 items-center justify-center gap-1.5 rounded-full text-[13px] transition-colors md:h-8",
        iconOnly ? "w-11 md:w-8" : "px-3",
        active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary",
      )}
    >
      {/* Static highlight for the server HTML / before hydration; the sliding one takes over. */}
      {active && <span aria-hidden="true" className={cn(highlightStyle, "inset-0 group-data-measured/list:hidden")} />}
      <Icon aria-hidden="true" sx={{ fontSize: 17, position: "relative" }} />
      {!iconOnly && <span className="relative">{label}</span>}
    </Link>
  );
}
