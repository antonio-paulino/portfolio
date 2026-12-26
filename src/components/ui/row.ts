/**
 * Hover of a list row that is one link (the link carries `group`): the title eases to
 * the interactive blue and steps 2px towards the reading direction, the date lights up
 * to primary ink. No arrow (see LinkArrow: arrows only where they say something).
 */
export const rowTitle =
  "transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-accent-interactive motion-reduce:transition-colors motion-reduce:group-hover:translate-x-0";

export const rowMeta = "transition-colors group-hover:text-ink-primary";

/**
 * Stretched link: the title's link covers its nearest positioned ancestor (a `relative` row
 * or cell) with an `::after`, so the whole of it is one click target with one accessible
 * link, and the focus ring draws round it. Other links inside sit above it (`relative z-10`).
 */
export const stretchedLink =
  "after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-accent-interactive";
