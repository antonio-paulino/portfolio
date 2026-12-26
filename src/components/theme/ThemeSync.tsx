"use client";

import { useLayoutEffect } from "react";
import { applyTheme } from "@/lib/theme";

/**
 * Switching language swaps the root layout (`[lang]`), and React renders a new <html>
 * without the `data-theme` the head script set. This puts it back before paint.
 */
export function ThemeSync() {
  useLayoutEffect(applyTheme, []);
  return null;
}
