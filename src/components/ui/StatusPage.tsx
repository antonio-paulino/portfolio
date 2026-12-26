import type { ReactNode } from "react";
import { Frame } from "@/components/ui/Frame";
import { frameGridWide, frameInset } from "@/components/ui/frame-styles";
import { displayHeading, leadText } from "@/components/ui/PageHeader";
import { textLinkStyles } from "@/components/ui/TextLink";
import { cn } from "@/lib/utils";

type StatusBandProps = {
  /** Short monospace text on the narrow track: `404`, `Error`, a language. */
  code: string;
  description: string;
  /** Pills / buttons under the copy. */
  actions: ReactNode;
  lang?: string;
};

type StatusPageProps = StatusBandProps & {
  title: string;
  /** More bands under the first (the bilingual 404). */
  children?: ReactNode;
};

/** Status screen shared by the 404 and the error boundaries, set like an article's header: a large title, then a band. */
export function StatusPage({ title, children, ...band }: StatusPageProps) {
  return (
    <Frame>
      <header className={cn("pt-16 pb-10 md:pt-44 md:pb-16", frameInset)}>
        <h1 className={cn("max-w-248 text-[min(2.75rem,11vw)] leading-[1.05] md:text-[clamp(2.75rem,6vw,5.25rem)]", displayHeading)}>
          {title}
        </h1>
      </header>
      <StatusBand {...band} />
      {children}
      {/* Closes the last band with a rule. */}
      <div />
    </Frame>
  );
}

export function StatusBand({ code, description, actions, lang }: StatusBandProps) {
  return (
    <div lang={lang} className={cn("py-8 md:py-9", frameGridWide, frameInset)}>
      <p className="font-mono text-xs text-ink-secondary lg:pt-1.5">{code}</p>
      <div>
        <p className={cn("max-w-144", leadText)}>{description}</p>
        <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
      </div>
    </div>
  );
}

/** Pill-styled `<button>` matching `TextLink variant="pill"`. */
export const pillButton = textLinkStyles.pill;
