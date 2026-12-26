import type { ReactNode } from "react";
import ChevronLeft from "@mui/icons-material/ChevronLeft";
import ChevronRight from "@mui/icons-material/ChevronRight";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import { cn } from "@/lib/utils";

type GalleryControlsProps = {
  count: number;
  index: number;
  onSelect: (index: number) => void;
};

/**
 * Thin horizontal bars (one per slide) plus previous / next buttons. Renders nothing
 * for a single slide. Client-only: it is rendered by `GalleryCarousel`.
 */
export function GalleryControls({ count, index, onSelect }: GalleryControlsProps) {
  const { gallery } = useDictionary();
  if (count < 2) return null;
  return (
    <div className="mt-6 flex items-center gap-3">
      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={format(gallery.showSlide, { index: i + 1, count })}
            aria-current={i === index ? "true" : undefined}
            // Tall hit area, 2px visual bar.
            className="group flex h-6 flex-1 items-center rounded-sm"
          >
            <span
              className={cn(
                "h-0.5 w-full rounded-full transition-colors duration-200",
                i === index ? "bg-ink-secondary/70" : "bg-line group-hover:bg-ink-secondary/30",
              )}
            />
          </button>
        ))}
      </div>

      <div className="flex gap-1">
        <ArrowButton label={gallery.previous} onClick={() => onSelect((index - 1 + count) % count)}>
          <ChevronLeft aria-hidden="true" sx={{ fontSize: 18 }} />
        </ArrowButton>
        <ArrowButton label={gallery.next} onClick={() => onSelect((index + 1) % count)}>
          <ChevronRight aria-hidden="true" sx={{ fontSize: 18 }} />
        </ArrowButton>
      </div>
    </div>
  );
}

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="press flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink-secondary transition-colors hover:border-accent-interactive/40 hover:text-ink-primary"
    >
      {children}
    </button>
  );
}
