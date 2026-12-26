import { cn } from "@/lib/utils";

/** The map's two markers in small, for legends and lists: a filled dot (visits logged) or a ring (none). */
export function Marker({ filled }: { filled: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full border-2 border-accent-interactive",
        filled ? "bg-accent-interactive" : "bg-canvas",
      )}
    />
  );
}
