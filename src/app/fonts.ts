import { Inter, JetBrains_Mono } from "next/font/google";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

/**
 * For <html>: sets the variables Tailwind's `font-sans` / `font-mono` (and the base body
 * font) read. The root layout and `global-error` both load these and globals.css, so they
 * share one stylesheet: with globals.css alone, `next dev` gives `global-error` its own copy
 * and preloads it, unused, on every page.
 */
export const fontVariables = `${inter.variable} ${jetbrainsMono.variable}`;
