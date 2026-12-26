"use client";

import { useDictionary } from "@/i18n/DictionaryProvider";
import { setPreference, themePreferences } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { themeIcons } from "./theme-icons";
import { useThemePreference } from "./useTheme";

/** The three theme choices side by side (System · Light · Dark), for the mobile menu. */
export function ThemeChoice() {
  const { theme } = useDictionary();
  const preference = useThemePreference();
  return (
    <div role="group" aria-label={theme.label} className="grid grid-cols-3 gap-1 rounded-full border border-line p-1">
      {themePreferences.map((item) => {
        const Icon = themeIcons[item];
        const selected = item === preference;
        return (
          <button
            key={item}
            type="button"
            aria-pressed={selected}
            onClick={() => setPreference(item)}
            className={cn(
              "press flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border text-[13px] transition-colors",
              selected
                ? "border-accent-interactive/40 bg-accent-primary/30 text-ink-primary"
                : "border-transparent text-ink-secondary hover:text-ink-primary",
            )}
          >
            <Icon aria-hidden="true" sx={{ fontSize: 16 }} />
            {theme.names[item]}
          </button>
        );
      })}
    </div>
  );
}
