import TuneOutlined from "@mui/icons-material/TuneOutlined";

/** Shared with `MobileMenu` (a plain module, so server components get the real string). */
export const mobileMenuId = "mobile-menu";

/**
 * The last button of the mobile dock: opens the "more" panel (language, theme, search,
 * links) through the native `popovertarget`, so it works before hydration too.
 */
export function MobileMenuButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      popoverTarget={mobileMenuId}
      aria-label={label}
      title={label}
      className="press flex h-9 w-11 cursor-pointer items-center justify-center rounded-full text-ink-secondary transition-colors hover:text-ink-primary"
    >
      <TuneOutlined aria-hidden="true" sx={{ fontSize: 17 }} />
    </button>
  );
}
