/**
 * Colour theme: the visitor picks `system`, `light` or `dark` (stored in localStorage;
 * `system` removes the key). The resolved theme is `data-theme` on <html>, which switches
 * the CSS tokens in globals.css. Client-safe; the DOM helpers only run in the browser.
 */
export const themePreferences = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof themePreferences)[number];
export type Theme = "light" | "dark";

const storageKey = "theme";
const lightQuery = "(prefers-color-scheme: light)";
/** Window event fired whenever the preference or the resolved theme changes. */
export const THEME_CHANGE = "themechange";

export const isThemePreference = (value: unknown): value is ThemePreference =>
  themePreferences.includes(value as ThemePreference);

export const resolveTheme = (preference: ThemePreference, systemIsLight: boolean): Theme =>
  preference === "system" ? (systemIsLight ? "light" : "dark") : preference;

/** The button cycles system → light → dark → system. */
export const nextPreference = (preference: ThemePreference): ThemePreference =>
  themePreferences[(themePreferences.indexOf(preference) + 1) % themePreferences.length];

/**
 * Inlined in <head> by the root layout, so the page paints in the right theme (no flash).
 * Mirrors `readPreference` + `resolveTheme` + `applyTheme`.
 */
export const themeScript = `(function(){try{var p=localStorage.getItem("${storageKey}"),t=p==="light"||p==="dark"?p:matchMedia("${lightQuery}").matches?"light":"dark",d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})()`;

export function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(storageKey);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export const readTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Sets `data-theme` from the stored preference and the system setting. */
export function applyTheme() {
  const theme = resolveTheme(readPreference(), matchMedia(lightQuery).matches);
  const root = document.documentElement;
  if (root.dataset.theme === theme) return;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  window.dispatchEvent(new Event(THEME_CHANGE));
}

export function setPreference(preference: ThemePreference) {
  try {
    if (preference === "system") localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, preference);
  } catch {
    // Storage blocked: the choice still applies to this page.
  }
  const apply = () => {
    applyTheme();
    window.dispatchEvent(new Event(THEME_CHANGE));
  };
  // Cross-fade the page where View Transitions exist (styles/motion.css), unless motion is reduced
  // or the visible theme stays the same (e.g. system → dark on a dark OS): it blocks clicks while it runs.
  const changes = resolveTheme(preference, matchMedia(lightQuery).matches) !== readTheme();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (changes && !reduced && typeof document.startViewTransition === "function") {
    document.startViewTransition(apply);
  } else apply();
}

/** For useSyncExternalStore: follows the setting, the system theme and other tabs. */
export function subscribeTheme(onChange: () => void) {
  const system = matchMedia(lightQuery);
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey) applyTheme();
  };
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_CHANGE, onChange);
  return () => {
    system.removeEventListener("change", applyTheme);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_CHANGE, onChange);
  };
}
