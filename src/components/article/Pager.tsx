import { frameInset, frameRowHover } from "@/components/ui/frame-styles";
import { LinkArrow } from "@/components/ui/LinkArrow";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import { cn } from "@/lib/utils";

type PagerItem = { permalink: string; title: string };

type PagerProps = {
  /** Accessible name of the navigation. */
  label: string;
  previous?: PagerItem;
  previousLabel: string;
  next?: PagerItem;
  nextLabel: string;
};

/** Neighbours of a post (older, newer) or a project (in the order of /projects), as two cells closing the frame. */
export function Pager({ label, previous, previousLabel, next, nextLabel }: PagerProps) {
  if (!previous && !next) return null;
  return (
    <nav aria-label={label}>
      <ul className="grid divide-y divide-line md:grid-cols-2 md:divide-y-0">
        {previous && (
          <li>
            <PagerLink item={previous} label={previousLabel} rel="prev" />
          </li>
        )}
        {next && (
          <li className="border-line md:col-start-2 md:border-l">
            <PagerLink item={next} label={nextLabel} rel="next" />
          </li>
        )}
      </ul>
    </nav>
  );
}

function PagerLink({ item, label, rel }: { item: PagerItem; label: string; rel: "prev" | "next" }) {
  return (
    <Link
      href={item.permalink}
      rel={rel}
      className={cn("group block h-full py-7 focus-visible:-outline-offset-2 md:py-8", frameInset, frameRowHover)}
    >
      <span className="flex items-center gap-1.5 font-mono text-xs text-ink-secondary">
        {rel === "prev" && <LinkArrow direction="back" />}
        {label}
        {rel === "next" && <LinkArrow direction="forward" />}
      </span>
      <span className="mt-2 block text-[1.0625rem] leading-snug font-semibold tracking-tight text-balance text-ink-primary transition-colors group-hover:text-accent-interactive md:text-xl">
        {item.title}
      </span>
    </Link>
  );
}
