import { themeScript } from "@/lib/theme";

/**
 * Sets `data-theme` on <html> before the first paint (the CSP allows inline scripts).
 * Render it in <head> of server-rendered documents, with `suppressHydrationWarning` on
 * <html> (the script changes its attributes before hydration). React must never render it
 * on the client, so switching language (a new root layout) is a full page load: see
 * `LanguageSwitcher` and the ⌘K "Switch to" command.
 */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
