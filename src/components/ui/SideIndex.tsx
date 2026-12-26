import { SectionIndex, type IndexEntry } from "@/components/ui/SectionIndex";

/** Sticky "On this page" index on the frame's narrow track, from lg up (below it, the page is one column). */
export function SideIndex({ entries, label }: { entries: readonly IndexEntry[]; label: string }) {
  return (
    <aside className="max-lg:hidden">
      <div className="sticky top-28">
        <p className="mb-4 font-mono text-xs text-ink-secondary">{label}</p>
        <SectionIndex entries={entries} label={label} />
      </div>
    </aside>
  );
}
