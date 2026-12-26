"use client";

import { createContext, use, type ReactNode } from "react";
import type { ClientDictionary } from "./client-dictionary";
import type { Locale } from "./locales";

type I18n = { locale: Locale; dictionary: ClientDictionary };

const I18nContext = createContext<I18n | null>(null);

/**
 * Hands the active locale's client groups (`pickClientDictionary()`) to client components.
 * Mounted once in the root layout.
 */
export function DictionaryProvider({ locale, dictionary, children }: I18n & { children: ReactNode }) {
  return <I18nContext value={{ locale, dictionary }}>{children}</I18nContext>;
}

/** Interface strings in client components. Server components call `getDictionary()` instead. */
export function useDictionary(): ClientDictionary {
  return useI18n().dictionary;
}

export function useLocale(): Locale {
  return useI18n().locale;
}

function useI18n(): I18n {
  const value = use(I18nContext);
  if (!value) throw new Error("useDictionary() must be used inside <DictionaryProvider>");
  return value;
}
