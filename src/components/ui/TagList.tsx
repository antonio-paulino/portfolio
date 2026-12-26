import { cn } from "@/lib/utils";

/**
 * Monospace tags separated by middots: `Kotlin · Compose · Spring Boot`. Each dot hangs in the
 * gap before its tag, so at the start of a line it falls outside the list and is clipped: a
 * wrapped list never begins or ends a line with a loose dot. (`/ ''`: not read out.)
 */
const separator = "relative before:absolute before:-left-[calc(1ch+0.5rem)] before:select-none before:content-['·'/'']";

export function TagList({
  tags,
  className,
  "aria-label": label,
}: {
  tags: readonly string[];
  className?: string;
  "aria-label"?: string;
}) {
  if (tags.length === 0) return null;
  return (
    <ul
      aria-label={label}
      className={cn("flex flex-wrap gap-x-[calc(1ch+1rem)] gap-y-1 overflow-x-clip font-mono text-xs text-ink-secondary", className)}
    >
      {tags.map((tag) => (
        <li key={tag} className={separator}>
          {tag}
        </li>
      ))}
    </ul>
  );
}
