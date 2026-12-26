import ArrowBack from "@mui/icons-material/ArrowBack";
import ArrowForward from "@mui/icons-material/ArrowForward";
import ArrowOutward from "@mui/icons-material/ArrowOutward";
import { cn } from "@/lib/utils";

export type ArrowDirection = "forward" | "back" | "external";

const icons = { forward: ArrowForward, back: ArrowBack, external: ArrowOutward };

/** A small nudge on hover of the parent `group`, in the arrow's own direction; none with reduced motion. */
const nudge: Record<ArrowDirection, string> = {
  forward: "motion-safe:group-hover:translate-x-0.5",
  back: "motion-safe:group-hover:-translate-x-0.5",
  external: "motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5",
};

/**
 * The arrow of a link, as a Material icon instead of a typed `→` / `←` / `↗`. Only where it
 * says something: external links point out, "back" links point left, the post pager points
 * both ways. Decorative only: the link text says where it goes.
 */
export function LinkArrow({ direction, className }: { direction: ArrowDirection; className?: string }) {
  const Icon = icons[direction];
  return (
    <Icon
      aria-hidden="true"
      // `!`: MUI's SvgIcon sets its own `transition: fill`, which beats a plain utility.
      className={cn("shrink-0 motion-safe:transition-transform!", nudge[direction], className)}
      sx={{ fontSize: "1.05em" }}
    />
  );
}
