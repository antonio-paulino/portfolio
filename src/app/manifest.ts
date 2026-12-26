import type { MetadataRoute } from "next";
import { defaultLocale } from "@/i18n/locales";
import { getProfile } from "@/lib/profile";

/**
 * Web app manifest (`/manifest.webmanifest`). One file for the whole site, so it uses the
 * default language; `/` sends each visitor to theirs. Canvas colours keep the mobile
 * browser chrome flush with the page.
 */
export default function manifest(): MetadataRoute.Manifest {
  const profile = getProfile(defaultLocale);
  return {
    name: profile.title,
    short_name: profile.name,
    description: profile.description,
    start_url: "/",
    display: "standalone",
    background_color: "#0D0F13",
    theme_color: "#0D0F13",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
