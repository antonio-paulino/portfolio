"use client";

import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import { nextPreference, setPreference } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { themeIcons } from "./theme-icons";
import { useThemePreference } from "./useTheme";

/**
 * Discreet button that cycles the colour theme: system → light → dark. The icon shows the
 * current choice; the label says it and what a click switches to.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme } = useDictionary();
  const preference = useThemePreference();
  const next = nextPreference(preference);
  const Icon = themeIcons[preference];
  const label = format(theme.toggle, { theme: theme.names[preference], next: theme.names[next] });
  return (
    <button
      type="button"
      onClick={() => setPreference(next)}
      aria-label={label}
      title={label}
      className={cn(
        "press flex size-7 cursor-pointer items-center justify-center rounded-md border border-line text-ink-secondary transition-colors hover:border-accent-interactive/40 hover:text-ink-primary",
        className,
      )}
    >
      <Icon aria-hidden="true" sx={{ fontSize: 15 }} />
    </button>
  );
}
