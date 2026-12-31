import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { localizeHref } from "@/i18n/LocaleLink";
import { swapLocale } from "@/i18n/locales";
import { rememberLocale } from "@/i18n/remember-locale";
import type { Command, Hit } from "@/lib/command-filter";
import { loadCommands } from "@/lib/command-source";
import { scrollToSection } from "@/lib/scroll-to-section";
import { setPreference } from "@/lib/theme";

/** The list, from `/[lang]/commands.json` (fetched once), and what each entry does. */
export function useCommands(onClose: () => void) {
  const router = useRouter();
  const locale = useLocale();
  const { command: t } = useDictionary();
  const [commands, setCommands] = useState<readonly Command[] | null>(null);
  const [failed, setFailed] = useState(false);
  /** Said in the footer: the email was copied. */
  const [status, setStatus] = useState("");

  useEffect(() => {
    let current = true;
    loadCommands(locale).then(
      (list) => current && setCommands(list),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [locale]);

  async function run(command: Hit) {
    if (command.kind === "copy") {
      try {
        await navigator.clipboard.writeText(command.value);
        setStatus(t.emailCopied);
      } catch {
        setStatus(command.value);
      }
      return;
    }
    onClose();
    if (command.kind === "theme") {
      setPreference(command.theme);
    } else if (command.kind === "locale") {
      rememberLocale(command.locale);
      // A full page load: the language is the root layout (see LanguageSwitcher).
      window.location.assign(swapLocale(window.location.pathname, command.locale));
    } else if (command.href.startsWith("http")) {
      window.open(command.href, "_blank", "noopener,noreferrer");
    } else {
      // Found in the text: straight to its section.
      const path = localizeHref(locale, command.href);
      const id = command.section?.id;
      router.push(id ? `${path}#${id}` : path);
      if (id) scrollToSection(path, id);
    }
  }

  return { commands, failed, status, run };
}
