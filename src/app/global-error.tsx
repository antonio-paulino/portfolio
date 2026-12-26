"use client";

import { useEffect } from "react";
import { ThemeSync } from "@/components/theme/ThemeSync";
import { LinkArrow } from "@/components/ui/LinkArrow";
import { pillButton, StatusPage } from "@/components/ui/StatusPage";
import { en } from "@/i18n/dictionaries/en";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the whole
 * document, so it renders its own <html>/<body> and loads globals.css and
 * the fonts, exactly as the layout does (see fonts.ts). The dictionary provider lives in
 * that layout too, so this page imports the default (English) strings directly.
 */
const { status } = en;

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-canvas text-ink-primary">
        {/* Rendered on the client only, so the theme is applied by an effect. */}
        <ThemeSync />
        <title>{status.error.title}</title>
        <main className="pt-8 md:pt-28">
          <StatusPage
            code={status.error.code}
            title={status.error.title}
            description={status.error.globalDescription}
            actions={
              <>
                <button type="button" onClick={() => retry()} className={pillButton}>
                  {status.error.retry}
                </button>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload on purpose: the router may be what failed */}
                <a href="/" className={pillButton}>
                  <LinkArrow direction="back" />
                  {status.home}
                </a>
              </>
            }
          />
        </main>
      </body>
    </html>
  );
}
