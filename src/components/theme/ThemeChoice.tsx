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
    <div role="group" aria-label={theme.label} className="flex w-full gap-0.5 rounded-full bg-ink-secondary/10 p-0.5">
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
              "press flex h-9 min-w-0 flex-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-1 text-sm font-medium",
              selected
                ? "bg-ink-secondary/20 text-ink-primary"
                : "text-ink-secondary hover:text-ink-primary",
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
