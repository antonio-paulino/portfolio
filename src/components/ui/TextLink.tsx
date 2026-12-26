import type { ReactNode } from "react";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { cn } from "@/lib/utils";
import { LinkArrow, type ArrowDirection } from "./LinkArrow";

/** Exported so a `<button>` can look exactly like a pill link (error pages). */
export const textLinkStyles = {
  /** Inline blue text link: "All posts", "Read the write-up". */
  text: "group inline-flex items-center gap-1.5 text-sm text-accent-interactive transition-colors hover:text-ink-primary",
  /** Thin-bordered pill button. */
  pill: "press group inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm text-ink-primary transition-colors hover:border-accent-interactive/40 hover:text-accent-interactive",
  /** The page's main action, beside a `pill`: filled with the primary ink. */
  solid:
    "press group inline-flex items-center gap-1.5 rounded-full border border-ink-primary bg-ink-primary px-4 py-2 text-sm font-medium text-canvas transition-colors hover:border-accent-interactive hover:bg-accent-interactive",
} as const;
const styles = textLinkStyles;

type TextLinkProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof styles;
  /**
   * The arrow icon, used sparingly: by default only http(s) links get one (`external`, they
   * leave the site); pages and mailto: get none. `back` puts a left arrow before the text.
   */
  arrow?: ArrowDirection | "none";
  className?: string;
};

/** Internal links go through next/link; http(s) links open in a new tab; mailto: stays a plain anchor. */
export function TextLink({ href, children, variant = "text", arrow, className }: TextLinkProps) {
  const classes = cn(styles[variant], className);
  const http = href.startsWith("http");
  const direction = arrow ?? (http ? "external" : "none");
  const content = (
    <>
      {direction === "back" && <LinkArrow direction="back" />}
      <span>{children}</span>
      {direction !== "back" && direction !== "none" && <LinkArrow direction={direction} />}
    </>
  );

  if (!href.startsWith("/") && !href.startsWith("#")) {
    const external = http ? { target: "_blank", rel: "noreferrer" } : {};
    return (
      <a href={href} {...external} className={classes}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
