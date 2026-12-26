import { frameBleedEnd, frameCellHeading } from "@/components/ui/frame-styles";
import { TextLink } from "@/components/ui/TextLink";
import type { Dictionary, Locale } from "@/i18n";
import { byRecency, formatSpan, type Dated } from "@/lib/period";
import { cn } from "@/lib/utils";

export type CvEntry = Dated & { title: string; place?: string; description?: string; note?: string; blogSlug?: string };

type CvListProps = {
  entries: readonly CvEntry[];
  locale: Locale;
  dict: Dictionary;
};

/**
 * CV entries as rows of the wide track, their rules running out to the frame's edge: the
 * span in monospace on the left, then the title, where, what, and an optional short note
 * (a grade) and a link to a post about it. The latest start comes first.
 */
export function CvList({ entries, locale, dict }: CvListProps) {
  return (
    <ol className={cn("divide-y divide-line", frameBleedEnd)}>
      {entries.toSorted(byRecency).map((entry) => (
        <li
          key={`${entry.start}-${entry.title}`}
          className="grid gap-1.5 px-6 py-7 first:pt-0 last:pb-0 md:grid-cols-[9.5rem_minmax(0,1fr)] md:gap-8 md:px-12 lg:pl-0 lg:first:pt-2"
        >
          <p className="font-mono text-xs text-ink-secondary tabular-nums md:pt-1.5">{formatSpan(entry, dict.about.present, locale)}</p>
          <div>
            <h3 className={frameCellHeading}>{entry.title}</h3>
            {entry.place && <p className="mt-1 font-mono text-xs text-ink-secondary">{entry.place}</p>}
            {entry.description && <p className="mt-2 max-w-144 text-row text-pretty text-ink-secondary">{entry.description}</p>}
            {entry.note && <p className="mt-2.5 font-mono text-xs text-ink-primary">{entry.note}</p>}
            {entry.blogSlug && (
              <TextLink href={`/blog/${entry.blogSlug}`} className="mt-3">
                {dict.work.writeUp}
              </TextLink>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
