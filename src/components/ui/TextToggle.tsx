import { cn } from "@/lib/utils";

type TextToggleProps = { label: string; /** The accessible name, when it says more than `label` (and starts with it). */ name?: string; selected: boolean; onClick: () => void; className?: string };

/** One choice of a set as plain monospace text, underlined in blue while it is selected (blog topics, travel routes). */
export function TextToggle({ label, name, selected, onClick, className }: TextToggleProps) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "cursor-pointer py-1.5 text-left font-mono text-xs underline underline-offset-6 transition-colors",
        selected ? "text-ink-primary decoration-accent-interactive" : "text-ink-secondary decoration-transparent hover:text-ink-primary",
        className,
      )}
    >
      {label}
    </button>
  );
}
