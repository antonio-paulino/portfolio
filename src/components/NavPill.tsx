"use client";

import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { usePathname } from "next/navigation";
import AutoStoriesOutlined from "@mui/icons-material/AutoStoriesOutlined";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import HomeOutlined from "@mui/icons-material/HomeOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import type { SvgIconComponent } from "@mui/icons-material";
import type { ReactNode } from "react";
import { dockTab, floating } from "@/components/nav/floating";
import { useNavHighlight } from "@/components/nav/useNavHighlight";
import { navigation, type NavHref } from "@/config/site";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { splitLocale } from "@/i18n/locales";
import { cn } from "@/lib/utils";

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

const rule = <span aria-hidden="true" className="mx-1 h-5 w-px bg-ink-secondary/20" />;

type NavPillProps = {
  /** `top`: the desktop pill. `bottom`: the phone's dock, equal tabs with the name under the icon. */
  variant: "top" | "bottom";
  /** After the links: the dock's menu button, the fifth tab. */
  trailing?: ReactNode;
};

/**
 * Floating pill with a sliding active highlight. Reads the pathname, which every route
 * resolves while prerendering, so the active link is already in the static HTML.
 */
export function NavPill({ variant, trailing }: NavPillProps) {
  const active = activeRoute(usePathname() ?? "");
  const dock = variant === "bottom";
  const { listRef, highlightRef, registerLink } = useNavHighlight(active?.href ?? null);
  const { nav } = useDictionary();
  const links = [{ href: "/" as NavHref, label: nav.home }, ...navigation.map(({ href, key }) => ({ href: href as NavHref, label: nav[key] }))];

  return (
    <nav aria-label={nav.label} className={cn(floating, "p-1", dock && "border-line-strong bg-surface/90")}>
      {/* Positioned wrapper: the links' offsetLeft is measured against it. */}
      <div ref={listRef} className={cn("group/list relative", dock && "w-4/5")}>
        {/* Sliding highlight: hidden until measured on the client. */}
        <span ref={highlightRef} aria-hidden="true" className={cn(highlightStyle, "inset-y-0 left-0 hidden group-data-measured/list:block")} />
        <ul className={dock ? "grid grid-cols-4" : "flex items-center gap-0.5"}>
          {links.map(({ href, label }, index) => (
            <li key={href} className={cn(!dock && "flex items-center gap-0.5")}>
              <PillLink
                ref={registerLink(href)}
                href={href}
                label={label}
                shape={dock ? "tab" : href === "/" ? "icon" : "link"}
                current={active?.href === href ? (active.exact ? "page" : "true") : undefined}
              />
              {index === 0 && !dock && rule}
            </li>
          ))}
        </ul>
      </div>
      {trailing}
    </nav>
  );
}

type PillLinkProps = {
  ref: (element: HTMLAnchorElement | null) => void;
  href: NavHref;
  label: string;
  shape: "tab" | "icon" | "link";
  /** `page` on the exact route, `true` on a section parent (e.g. Blog while reading a post). */
  current: "page" | "true" | undefined;
};

function PillLink({ ref, href, label, shape, current }: PillLinkProps) {
  const Icon = icons[href];
  const active = current !== undefined;
  const iconOnly = shape === "icon";
  return (
    <Link
      ref={ref}
      href={href}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      aria-current={current}
      className={cn(
        shape === "tab" ? dockTab : "press relative flex h-9 items-center justify-center gap-2 rounded-full text-sm font-medium",
        iconOnly && "w-9",
        shape === "link" && "px-3",
        active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary",
      )}
    >
      {/* Static highlight for the server HTML / before hydration; the sliding one takes over. */}
      {active && <span aria-hidden="true" className={cn(highlightStyle, "inset-0 group-data-measured/list:hidden")} />}
      <Icon aria-hidden="true" className={cn("relative", active && "text-accent-interactive")} sx={{ fontSize: shape === "tab" ? 22 : 17 }} />
      {!iconOnly && <span className="relative">{label}</span>}
    </Link>
  );
}
