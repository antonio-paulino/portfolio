"use client";

import { useSyncExternalStore } from "react";
import { readPreference, readTheme, subscribeTheme, type Theme, type ThemePreference } from "@/lib/theme";

/** The visitor's choice (`system` on the server and during hydration). */
export const useThemePreference = (): ThemePreference =>
  useSyncExternalStore(subscribeTheme, readPreference, () => "system");

/** The theme in use, for code that needs real colours (Mermaid, the map). Dark on the server. */
export const useResolvedTheme = (): Theme => useSyncExternalStore(subscribeTheme, readTheme, () => "dark");
