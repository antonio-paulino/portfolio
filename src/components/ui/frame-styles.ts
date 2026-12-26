/**
 * The hairline frame every page sits in (`Frame`; the home page from below its hero). Its
 * sections are split by rules, share the same inner edges and the same two-column grid.
 */
export const frameInset = "px-6 md:px-12";

/** A narrow and a wide track, for short rows: two columns from md up. */
export const frameGrid = "grid gap-4 md:grid-cols-[1fr_2.2fr] md:gap-8";

/** The same tracks from lg up, for page heads, sections and running text. */
export const frameGridWide = "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:gap-8";

/** Pulls a full-width part (rows, cells, a diagram panel) out to the frame's edges. */
export const frameBleed = "-mx-6 md:-mx-12";

/** Pulls the wide track of `frameGridWide` out to the frame's right edge (both edges while it is one column). */
export const frameBleedEnd = "-mx-6 md:-mx-12 lg:ml-0";

export const frameHeading = "text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink-primary md:text-[2.5rem]";

/** The title of a full-width row: a project, a post, a year of trips. */
export const frameRowHeading = "text-2xl leading-[1.2] font-semibold tracking-[-0.025em] text-balance text-ink-primary md:text-[1.75rem]";

/** The title of a cell or of a CV entry. */
export const frameCellHeading = "text-xl leading-snug font-semibold tracking-tight text-balance text-ink-primary";

/** A section's heading, with its "see all" link (or a count) on the right from md up. */
export const frameTitleRow = "flex flex-col gap-x-6 gap-y-2 md:flex-row md:items-baseline md:justify-between";

/** The quiet fill behind a drawing. */
export const drawingPanel = "bg-surface/45";

/** Hover of a full-width row or cell that is one link. */
export const frameRowHover = "transition-colors hover:bg-surface/55";
