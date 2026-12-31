"use client";

import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import { nextPreference, setPreference } from "@/lib/theme";
import { toolButton } from "@/components/nav/floating";
import { themeIcons } from "./theme-icons";
import { useThemePreference } from "./useTheme";

/**
 * Discreet button that cycles the colour theme: system → light → dark. The icon shows the
 * current choice; the label says it and what a click switches to.
 */
export function ThemeToggle() {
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
      className={toolButton}
    >
      <Icon aria-hidden="true" sx={{ fontSize: 17 }} />
    </button>
  );
}
