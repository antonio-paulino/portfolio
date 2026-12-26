import { frameInset } from "@/components/ui/frame-styles";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/**
 * Closes the page's frame, on its inner edges. Social links, language and theme live in the
 * top bar (and in the mobile dock's "more" panel), so the footer only signs off.
 */
export async function Footer() {
  const { profile } = await getI18n();
  return (
    <footer className="md:px-10">
      <p className={cn("mx-auto max-w-300 border-t border-line py-6 text-sm text-ink-secondary", frameInset)}>
        © {process.env.BUILD_YEAR} <span aria-hidden="true">/</span> <span className="text-ink-primary">{profile.name}</span>
      </p>
    </footer>
  );
}
