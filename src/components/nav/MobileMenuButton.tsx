import TuneOutlined from "@mui/icons-material/TuneOutlined";
import { cn } from "@/lib/utils";
import { dockTab } from "./floating";

/** Shared with `MobileMenu` (a plain module, so server components get the real string). */
export const mobileMenuId = "mobile-menu";

/**
 * The dock's last tab: opens the menu (search, language, theme, links) through the native
 * `popovertarget`, so it works before hydration too.
 */
export function MobileMenuButton({ label }: { label: string }) {
  return (
    <button type="button" popoverTarget={mobileMenuId} className={cn(dockTab, "w-1/5 text-ink-primary/80 hover:text-ink-primary")}>
      <TuneOutlined aria-hidden="true" sx={{ fontSize: 22 }} />
      {label}
    </button>
  );
}
